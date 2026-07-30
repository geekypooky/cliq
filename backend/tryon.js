import axios from 'axios';

const YOUCAM_TRYON_API_KEY = process.env.YOUCAM_TRYON_API_KEY;
const BASE_URL = 'https://yce-api-01.makeupar.com/s2s/v3.0/task/cloth';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runYouCamTask(srcImageUrl, refImageUrl, garmentCategory) {
  if (!YOUCAM_TRYON_API_KEY) {
    throw new Error('YouCam Try-On API key is not configured.');
  }

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${YOUCAM_TRYON_API_KEY}`
  };

  // 1. Start the Try-On Task
  let category = "auto";
  if (garmentCategory) {
    const lowerCat = garmentCategory.toLowerCase();
    if (lowerCat.includes('top')) category = 'upper_body';
    else if (lowerCat.includes('bottom')) category = 'lower_body';
    else if (lowerCat.includes('dress')) category = 'full_body';
  }

  const payload = {
    src_file_url: srcImageUrl,
    ref_file_url: refImageUrl,
    garment_category: category,
    change_shoes: false
  };

  console.log(`Starting Virtual Try-On task for category: ${category}`);
  
  let startRes;
  try {
    startRes = await axios.post(BASE_URL, payload, { headers });
  } catch (startErr) {
    console.error('Try-On Start Error:', startErr.response?.data || startErr.message);
    throw new Error('Failed to start YouCam try-on task.');
  }

  const taskId = startRes.data?.data?.task_id;
  if (!taskId) {
    throw new Error('Failed to retrieve task_id from YouCam.');
  }

  // 2. Poll the Task until completion
  const maxAttempts = 60; // 2 minutes timeout
  const intervalMs = 2000;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const pollUrl = `${BASE_URL}/${taskId}`;
    let pollRes;
    try {
      pollRes = await axios.get(pollUrl, { headers });
    } catch (pollErr) {
      console.error('Polling request failed:', pollErr.response?.data || pollErr.message);
      throw new Error('Failed to poll YouCam status.');
    }

    const status = pollRes.data?.data?.task_status;
    console.log(`[Try-On Polling] Attempt ${attempt}, status = ${status}`);

    if (status === 'success') {
      const results = pollRes.data?.data?.results;
      const finalImageUrl = results?.url;
      if (!finalImageUrl) {
        throw new Error('Task succeeded but no image URL returned.');
      }
      return finalImageUrl;
    }

    if (status === 'error') {
      console.error('YouCam Task failed:', pollRes.data);
      throw new Error('YouCam processing failed on their servers.');
    }

    await sleep(intervalMs);
  }

  throw new Error('Task timed out while polling.');
}

export async function virtualTryOn(req, res) {
  try {
    const { srcImageUrl, refImageUrl, garmentCategory } = req.body;

    if (!srcImageUrl || !refImageUrl) {
      return res.status(400).json({ error: 'Missing source or reference image URL.' });
    }

    const finalImageUrl = await runYouCamTask(srcImageUrl, refImageUrl, garmentCategory);
    res.json({ success: true, imageUrl: finalImageUrl });

  } catch (error) {
    console.error('virtualTryOn error:', error.message);
    res.status(500).json({ error: error.message || 'An unexpected error occurred during virtual try-on.' });
  }
}
