import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { analyzeSkinImage } from './youcam.js';
import { analyzeSkincareProduct } from './skincare.js';
import { generateRoutine } from './routine.js';
import { analyzeClothingItem, generateOutfit, uploadUserPhoto, getWardrobeItems } from './wardrobe.js';
import { virtualTryOn } from './tryon.js';

const app = express();
const PORT = process.env.PORT || 3001;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are supported'));
    }
  },
});

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', youcamConfigured: Boolean(process.env.YOUCAM_API_KEY) });
});

app.post('/api/skin-analysis', upload.single('photo'), async (req, res) => {
  try {
    const apiKey = process.env.YOUCAM_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'YouCam API key is not configured on the server' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No photo uploaded. Please select an image.' });
    }

    const results = await analyzeSkinImage(apiKey, req.file);
    res.json(results);
  } catch (err) {
    console.error('Skin analysis error:', err.message);
    res.status(500).json({ error: err.message || 'Skin analysis failed' });
  }
});

app.post('/api/analyze-skincare', upload.single('photo'), analyzeSkincareProduct);

app.post('/api/generate-routine', express.json(), generateRoutine);

// Wardrobe routes
app.get('/api/wardrobe', getWardrobeItems);
app.post('/api/analyze-clothing', upload.single('photo'), analyzeClothingItem);
app.post('/api/generate-outfit', express.json(), generateOutfit);
app.post('/api/upload-model', upload.single('photo'), uploadUserPhoto);
app.post('/api/virtual-try-on', express.json(), virtualTryOn);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message });
  }
});
console.log(
  "YOUCAM KEY:",
  process.env.YOUCAM_API_KEY?.substring(0, 10)
);
app.listen(PORT, () => {
  console.log(`CLIQ backend running on http://localhost:${PORT}`);
});
