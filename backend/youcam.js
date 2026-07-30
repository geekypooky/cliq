const YOUCAM_BASE = 'https://yce-api-01.makeupar.com/s2s/v2.1';

const SD_CONCERNS = [
  'moisture',
  'texture',
  'pore',
  'age_spot',
  'wrinkle',
  'acne',
  'redness',
  'oiliness',
  'radiance',
  'eye_bag',
  'dark_circle_v2',
  'droopy_upper_eyelid',
  'droopy_lower_eyelid',
  'firmness',
  'tear_trough',
  'skin_type',
];

const CONCERN_LABELS = {
  moisture: 'Hydration',
  texture: 'Texture',
  pore: 'Pores',
  age_spot: 'Dark Spots',
  wrinkle: 'Wrinkles',
  acne: 'Acne',
  redness: 'Redness',
  oiliness: 'Oiliness',
  radiance: 'Radiance',
  eye_bag: 'Eye Bags',
  dark_circle_v2: 'Dark Circles',
  droopy_upper_eyelid: 'Droopy Upper Eyelid',
  droopy_lower_eyelid: 'Droopy Lower Eyelid',
  firmness: 'Firmness',
  tear_trough: 'Tear Trough',
};

function authHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
}

async function requestFileUpload(apiKey, file) {
  const response = await fetch(`${YOUCAM_BASE}/file/skin-analysis`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({
      files: [
        {
          content_type: file.mimetype,
          file_name: file.originalname,
          file_size: file.size,
        },
      ],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to initialize file upload');
  }

  const fileEntry = data.data?.files?.[0];
  if (!fileEntry?.file_id || !fileEntry?.requests?.[0]?.url) {
    throw new Error('Invalid file upload response from YouCam API');
  }

  return {
    fileId: fileEntry.file_id,
    uploadUrl: fileEntry.requests[0].url,
    uploadHeaders: fileEntry.requests[0].headers || {},
  };
}

async function uploadToPresignedUrl(uploadUrl, uploadHeaders, fileBuffer, mimetype) {
  const headers = {
    'Content-Type': mimetype,
    ...uploadHeaders,
  };

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers,
    body: fileBuffer,
  });

  if (!response.ok) {
    throw new Error('Failed to upload image to YouCam storage');
  }
}

async function createAnalysisTask(apiKey, fileId) {
  const response = await fetch(`${YOUCAM_BASE}/task/skin-analysis`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({
      src_file_id: fileId,
      dst_actions: SD_CONCERNS,
      format: 'json',
      pf_camera_kit: false,
      miniserver_args: {
        enable_mask_overlay: true,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to create skin analysis task');
  }

  const taskId = data.data?.task_id;
  if (!taskId) {
    throw new Error('No task ID returned from YouCam API');
  }

  return taskId;
}

async function pollTaskResult(apiKey, taskId, maxAttempts = 30, intervalMs = 2000) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(`${YOUCAM_BASE}/task/skin-analysis/${encodeURIComponent(taskId)}`, {
      method: 'GET',
      headers: authHeaders(apiKey),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to check analysis status');
    }

    const taskStatus = data.data?.task_status;
    if (taskStatus === 'success') {
      return data.data;
    }
    if (taskStatus === 'error') {
      throw new Error(data.data?.error || 'Skin analysis task failed');
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Analysis timed out. Please try again.');
}

function formatConcernResults(taskData) {
  const output = taskData.results?.output || [];

  let overallScore = null;
  let skinAge = null;
  let resizedImageUrl = null;
  const skinTypes = [];
  const concerns = [];

  for (const item of output) {
    if (item.type === 'all') {
      overallScore = Math.round(item.score);
      continue;
    }
    if (item.type === 'skin_age') {
      skinAge = Math.round(item.score);
      continue;
    }
    if (item.type === 'resize_image') {
      resizedImageUrl = item.mask_urls?.[0] || null;
      continue;
    }
    if (item.type === 'skin_type') {
      skinTypes.push({
        region: item.region || 'whole',
        skinType: item.skin_type,
        maskUrls: item.mask_urls || [],
      });
      continue;
    }

    if (item.ui_score != null || item.raw_score != null) {
      concerns.push({
        type: item.type,
        label: CONCERN_LABELS[item.type] || item.type,
        score: item.ui_score ?? Math.round(item.raw_score ?? 0),
        rawScore: item.raw_score,
        maskUrls: item.mask_urls || [],
      });
    }
  }

  concerns.sort((a, b) => a.score - b.score);

  const primarySkinType =
    skinTypes.find((entry) => entry.region === 'whole')?.skinType ||
    skinTypes[0]?.skinType ||
    null;

  return {
    overallScore,
    skinAge,
    skinType: primarySkinType,
    skinTypes,
    concerns,
    primaryConcern: concerns[0]
      ? { type: concerns[0].type, label: concerns[0].label, score: concerns[0].score }
      : null,
    resizedImageUrl,
    taskId: taskData.task_id,
  };
}

export async function analyzeSkinImage(apiKey, file) {
  const { fileId, uploadUrl, uploadHeaders } = await requestFileUpload(apiKey, file);
  await uploadToPresignedUrl(uploadUrl, uploadHeaders, file.buffer, file.mimetype);
  const taskId = await createAnalysisTask(apiKey, fileId);
  const taskData = await pollTaskResult(apiKey, taskId);
  return formatConcernResults(taskData);
}
