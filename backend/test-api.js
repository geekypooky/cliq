import 'dotenv/config';

const YOUCAM_BASE = 'https://yce-api-01.makeupar.com/s2s/v2.1';
const apiKey = process.env.YOUCAM_API_KEY;

function authHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
}

async function run() {
  console.log("Using API Key:", apiKey);
  const response = await fetch(`${YOUCAM_BASE}/file/skin-analysis`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({
      files: [
        {
          content_type: 'image/jpeg',
          file_name: 'test.jpg',
          file_size: 1000,
        },
      ],
    }),
  });

  const text = await response.text();
  console.log('Response:', response.status, text);
}

run();
