import { createClient } from '@supabase/supabase-js';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { runYouCamTask } from './tryon.js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const nvidiaApiKey = process.env.NVIDIA_API_KEY;

export async function analyzeClothingItem(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    if (!supabaseUrl || !nvidiaApiKey) {
      return res.status(500).json({ error: 'Server configuration missing' });
    }

    // 1. Upload image to Supabase Storage (bucket: wardrobe-images)
    const fileExt = req.file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('wardrobe-images')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload image' });
    }

    const { data: publicUrlData } = supabase.storage
      .from('wardrobe-images')
      .getPublicUrl(fileName);
    const imageUrl = publicUrlData.publicUrl;

    // 2. Analyze with Nvidia Vision AI
    const base64Image = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${base64Image}`;

    const promptText = `Analyze this clothing item and extract the following information.
You MUST return the response as a single, valid JSON object ONLY. Do NOT include any markdown formatting, do NOT include backticks, do NOT include any introductory text. 

The JSON MUST use exactly these keys, and their values must be strings:
- category (e.g. Top, Bottom, Dress, Shoes, Accessory)
- color
- style (e.g. Casual, Formal, Streetwear, Athletic)
- material
- occasion (e.g. Work, Party, Everyday, Beach)
- season (e.g. Summer, Winter, All-season)

Example of EXACT expected output format:
{
  "category": "Unknown",
  "color": "Unknown",
  "style": "Unknown",
  "material": "Unknown",
  "occasion": "Unknown",
  "season": "Unknown"
}

If any specific field cannot be determined, set its value to 'Unknown'.`;

    const payload = {
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [
        {
          role: "system",
          content: "You are a fashion AI. You only respond with raw, valid JSON objects. You never use markdown."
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

    console.log("Calling Nvidia Vision AI for Wardrobe...");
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
      return res.status(500).json({ error: 'Failed to parse clothing analysis results.' });
    }

    // 3. Insert into Supabase database (table: wardrobe_items)
    const dbRecord = {
      image_url: imageUrl,
      category: analysisData.category || 'Unknown',
      color: analysisData.color || 'Unknown',
      style: analysisData.style || 'Unknown',
      material: analysisData.material || 'Unknown',
      occasion: analysisData.occasion || 'Unknown',
      season: analysisData.season || 'Unknown'
    };

    const { data: insertedData, error: dbError } = await supabase
      .from('wardrobe_items')
      .insert([dbRecord])
      .select()
      .single();

    if (dbError) {
      console.error('Supabase DB Insert Error:', dbError);
      return res.status(500).json({ error: 'Failed to save clothing item to database' });
    }

    res.json(insertedData);
  } catch (error) {
    console.error('analyzeClothingItem error:', error.message);
    res.status(500).json({ error: 'An unexpected error occurred during clothing analysis.' });
  }
}

export async function generateOutfit(req, res) {
  try {
    const { userPrompt, userModelUrl } = req.body;

    if (!supabaseUrl || !nvidiaApiKey) {
      return res.status(500).json({ error: 'Server configuration missing.' });
    }
    
    if (!userModelUrl) {
      return res.status(400).json({ error: 'Please upload your Virtual Model photo first!' });
    }

    // 1. Fetch user's entire wardrobe from Supabase
    const { data: items, error: dbError } = await supabase
      .from('wardrobe_items')
      .select('*');

    if (dbError) {
      console.error('Supabase fetch error:', dbError);
      return res.status(500).json({ error: 'Failed to retrieve wardrobe.' });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ 
        error: 'Your wardrobe is empty. Please upload some clothes first.' 
      });
    }

    // 2. Construct the RAG Prompt for the LLM
    const systemPrompt = `You are an elite, world-class personal stylist and fashion AI.
Your task is to assemble a complete, stylish, and cohesive outfit for the user based on their specific request.

RULES:
1. You MUST ONLY use clothing items from the "Available Wardrobe" provided below. Do not invent clothes.
2. Select a Top and Bottom, OR a single Dress. Do not select a Top and a Dress at the same time.
3. You MUST return your response as a valid JSON object ONLY. No markdown wrapping the JSON.
4. The JSON must match this structure exactly:
{
  "advice": "Your enthusiastic description of why you picked this outfit and why it works (can include markdown).",
  "selected_items": [
    { "url": "EXACT image_url from the wardrobe", "category": "EXACT category from the wardrobe" }
  ]
}`;

    const wardrobeJSON = JSON.stringify(items.map(i => ({
      category: i.category,
      color: i.color,
      style: i.style,
      material: i.material,
      occasion: i.occasion,
      season: i.season,
      url: i.image_url // VERY IMPORTANT: provide URL so LLM can return it
    })), null, 2);

    const llmPrompt = `
### User's Request:
${userPrompt || 'Build me a cool outfit for today.'}

### Available Wardrobe (User's Closet):
${wardrobeJSON}

Please assemble the outfit and return the JSON now!`;

    console.log("Calling Nvidia Reasoning LLM for outfit generation...");
    
    // 3. Call the Reasoning LLM using Axios
    const payload = {
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: llmPrompt }
      ],
      temperature: 0.3, // lower temperature for strict JSON
      top_p: 0.9,
      max_tokens: 1500,
      stream: false
    };

    const headers = {
      "Authorization": `Bearer ${nvidiaApiKey}`,
      "Accept": "application/json",
      "Content-Type": "application/json"
    };

    const nvidiaRes = await axios.post("https://integrate.api.nvidia.com/v1/chat/completions", payload, { headers });
    let content = nvidiaRes.data.choices[0]?.message?.content || "{}";

    // Clean up potential markdown formatting from LLM
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      content = jsonMatch[0];
    }
    
    let aiResponse = {};
    try {
      aiResponse = JSON.parse(content);
    } catch (parseErr) {
      console.error("Failed to parse Stylist JSON response:", content);
      return res.status(500).json({ error: 'Stylist failed to pick an outfit properly.' });
    }

    const { advice, selected_items } = aiResponse;
    if (!selected_items || selected_items.length === 0) {
      return res.status(400).json({ error: 'The AI could not find suitable clothes in your wardrobe for this request.' });
    }

    // 4. Chain YouCam API Calls
    console.log("Stylist chose items:", selected_items.length);
    let currentImageUrl = userModelUrl;
    
    // Process items in order (e.g., lower_body then upper_body, or just full_body)
    for (const item of selected_items) {
      console.log(`Sending item to YouCam: ${item.category} - ${item.url}`);
      try {
        currentImageUrl = await runYouCamTask(currentImageUrl, item.url, item.category);
      } catch (tryonErr) {
        console.error('YouCam Try-On failed for item:', item, tryonErr.message);
        // We can either abort entirely or continue. Let's abort and tell the user.
        return res.status(500).json({ error: `Failed to stitch ${item.category} onto model.` });
      }
    }

    // 5. Return the generated outfit + final stitched image
    res.json({ outfit: advice, imageUrl: currentImageUrl });

  } catch (error) {
    if (error.response) {
      console.error('generateOutfit API error:', error.response.data);
    } else {
      console.error('generateOutfit error:', error.message);
    }
    res.status(500).json({ error: 'An unexpected error occurred while generating the outfit.' });
  }
}

export async function uploadUserPhoto(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    if (!supabaseUrl) {
      return res.status(500).json({ error: 'Server configuration missing' });
    }

    const fileExt = req.file.originalname.split('.').pop();
    const fileName = `user-model-${Date.now()}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('wardrobe-images')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload image' });
    }

    const { data: publicUrlData } = supabase.storage
      .from('wardrobe-images')
      .getPublicUrl(fileName);
      
    res.json({ url: publicUrlData.publicUrl });
  } catch (error) {
    console.error('uploadUserPhoto error:', error.message);
    res.status(500).json({ error: 'Failed to upload photo.' });
  }
}

export async function getWardrobeItems(req, res) {
  try {
    const { data: items, error } = await supabase
      .from('wardrobe_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return res.status(500).json({ error: 'Failed to retrieve wardrobe.' });
    }

    res.json(items);
  } catch (error) {
    console.error('getWardrobeItems error:', error.message);
    res.status(500).json({ error: 'An unexpected error occurred while fetching wardrobe.' });
  }
}
