import { createClient } from '@supabase/supabase-js';
import axios from 'axios';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const apiKey = process.env.NVIDIA_API_KEY;

export async function generateRoutine(req, res) {
  try {
    const { userConcerns, youcamData } = req.body;

    if (!supabaseUrl || !apiKey) {
      return res.status(500).json({ error: 'Server configuration missing.' });
    }

    // 1. Fetch user's entire product inventory from Supabase
    const { data: products, error: dbError } = await supabase
      .from('skincare_products')
      .select('*');

    if (dbError) {
      console.error('Supabase fetch error:', dbError);
      return res.status(500).json({ error: 'Failed to retrieve products.' });
    }

    if (!products || products.length === 0) {
      return res.status(400).json({ 
        error: 'No products found in your vault. Please upload some products first.' 
      });
    }

    // 2. Construct the RAG Prompt for the LLM
    const systemPrompt = `You are a world-class, board-certified dermatologist and skincare expert AI.
Your task is to build a safe, effective, and customized Morning (AM) and Evening (PM) skincare routine for the user.

RULES:
1. You MUST ONLY recommend products from the "Available Inventory" provided below. Do not invent products.
2. You MUST check for chemical conflicts (e.g., do not mix strong AHAs/BHAs with Retinol in the same routine without warning).
3. Base your recommendations on the user's "Subjective Concerns" and "YouCam AI Analysis".
4. Output the response in Markdown format, using clear headings for Morning Routine, Evening Routine, and Warnings/Advice.
5. Explain briefly WHY you selected each product for them.`;

    const inventoryJSON = JSON.stringify(products.map(p => ({
      name: p.product_name,
      actives: p.key_active_ingredients,
      humectants: p.humectants,
      irritants: p.potential_irritants,
      acne_triggers: p.acne_triggers,
      warnings: p.pregnancy_concerns
    })), null, 2);

    const userPrompt = `
### User's Subjective Concerns:
${userConcerns || 'None provided.'}

### YouCam AI Analysis Results:
${JSON.stringify(youcamData || {}, null, 2)}

### Available Inventory (User's Vault):
${inventoryJSON}

Please generate the customized routine now.`;

    console.log("Calling Nvidia Reasoning LLM for routine generation via axios...");
    
    // 3. Call the Reasoning LLM using Axios
    const payload = {
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.2,
      top_p: 0.7,
      max_tokens: 2048,
      stream: false
    };

    const headers = {
      "Authorization": `Bearer ${apiKey}`,
      "Accept": "application/json",
      "Content-Type": "application/json"
    };

    const nvidiaRes = await axios.post("https://integrate.api.nvidia.com/v1/chat/completions", payload, { headers });
    const routineText = nvidiaRes.data.choices[0]?.message?.content || "Failed to generate routine.";

    // 4. Return the generated routine
    res.json({ routine: routineText });

  } catch (error) {
    if (error.response) {
      console.error('generateRoutine Nvidia API error:', error.response.data);
    } else {
      console.error('generateRoutine error:', error.message);
    }
    res.status(500).json({ error: 'An unexpected error occurred while generating the routine.' });
  }
}
