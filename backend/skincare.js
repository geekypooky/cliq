import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const nvidiaApiKey = process.env.NVIDIA_API_KEY;

export async function analyzeSkincareProduct(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    if (!supabaseUrl || !nvidiaApiKey) {
      return res.status(500).json({ error: 'Server configuration missing (Supabase or Nvidia API Key)' });
    }

    // 1. Upload image to Supabase Storage
    const fileExt = req.file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload image' });
    }

    const { data: publicUrlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);
    const imageUrl = publicUrlData.publicUrl;

    // 2. Prepare for Nvidia API
    const base64Image = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${base64Image}`;

    const promptText = `Analyze this skincare product image (could be the front label or ingredient list) and extract the following information. 
You MUST return the response as a single, valid JSON object ONLY. Do NOT include any markdown formatting, do NOT include backticks, do NOT include any introductory or concluding text like "Here is your JSON". 

The JSON MUST use exactly these keys, and their values must be strings:
- product_name
- key_active_ingredients
- uv_filters
- barrier_supporting_ingredients
- humectants
- emollients
- potential_irritants
- fragrance_presence
- alcohols
- preservatives
- acne_triggers
- pregnancy_concerns

Example of EXACT expected output format:
{
  "product_name": "Unknown",
  "key_active_ingredients": "Unknown",
  "uv_filters": "Unknown",
  "barrier_supporting_ingredients": "Unknown",
  "humectants": "Unknown",
  "emollients": "Unknown",
  "potential_irritants": "Unknown",
  "fragrance_presence": "Unknown",
  "alcohols": "Unknown",
  "preservatives": "Unknown",
  "acne_triggers": "Unknown",
  "pregnancy_concerns": "Unknown"
}

If any specific field cannot be determined from the image, set its value to 'Unknown' or a brief description. Do NOT use arrays, use comma-separated strings instead.`;

    const payload = {
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [
        {
          role: "system",
          content: "You are a skincare analysis API. You only respond with raw, valid JSON objects. You never use markdown. You never explain your response."
        },
        {
          role: "user",
          content: [
            { type: "image_url", image_url: { url: dataUrl } },
            { type: "text", text: promptText }
          ]
        }
      ],
      max_tokens: 1024,
      temperature: 0.3,
      stream: false
    };

    const headers = {
      "Authorization": `Bearer ${nvidiaApiKey}`,
      "Accept": "application/json"
    };

    console.log("Calling Nvidia API...");
    const nvidiaRes = await axios.post("https://integrate.api.nvidia.com/v1/chat/completions", payload, { headers });
    let content = nvidiaRes.data.choices[0]?.message?.content || "{}";
    
    // Clean up potential markdown formatting from LLM
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Extract JSON using regex in case LLM adds conversational text
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      content = jsonMatch[0];
    }
    
    let analysisData = {};
    try {
      analysisData = JSON.parse(content);
    } catch (parseErr) {
      console.error("Failed to parse LLM JSON response:", content);
      return res.status(500).json({ error: 'Failed to parse analysis results.' });
    }

    // 3. Insert into Supabase database
    const dbRecord = {
      image_url: imageUrl,
      product_name: analysisData.product_name || 'Unknown',
      key_active_ingredients: analysisData.key_active_ingredients || 'Unknown',
      uv_filters: analysisData.uv_filters || 'Unknown',
      barrier_supporting_ingredients: analysisData.barrier_supporting_ingredients || 'Unknown',
      humectants: analysisData.humectants || 'Unknown',
      emollients: analysisData.emollients || 'Unknown',
      potential_irritants: analysisData.potential_irritants || 'Unknown',
      fragrance_presence: analysisData.fragrance_presence || 'Unknown',
      alcohols: analysisData.alcohols || 'Unknown',
      preservatives: analysisData.preservatives || 'Unknown',
      acne_triggers: analysisData.acne_triggers || 'Unknown',
      pregnancy_concerns: analysisData.pregnancy_concerns || 'Unknown',
    };

    const { data: insertedData, error: dbError } = await supabase
      .from('skincare_products')
      .insert([dbRecord])
      .select()
      .single();

    if (dbError) {
      console.error('Supabase DB Insert Error:', dbError);
      return res.status(500).json({ error: 'Failed to save product to database' });
    }

    res.json(insertedData);
  } catch (error) {
    if (error.response) {
      console.error('analyzeSkincareProduct Nvidia API error:', error.response.data);
    } else {
      console.error('analyzeSkincareProduct error:', error.message);
    }
    res.status(500).json({ error: 'An unexpected error occurred during analysis.' });
  }
}
