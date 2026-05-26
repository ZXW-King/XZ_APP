import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { loadConfig } from './config';
import { parsePlan } from './providers/llm';
import { transcribeAudio } from './providers/asr';

dotenv.config();

const config = loadConfig();
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({
    ok: true,
    llmProvider: config.llm.provider,
    asrProvider: config.asr.provider
  });
});

app.post('/api/ai/parse-plan', async (request, response) => {
  try {
    if (!request.body?.text || !Array.isArray(request.body.members) || !request.body.referenceDate) {
      response.status(400).json({ error: 'text, members, and referenceDate are required' });
      return;
    }

    response.json(await parsePlan(request.body, config));
  } catch (error) {
    response.status(502).json({ error: error instanceof Error ? error.message : 'parse failed' });
  }
});

app.post('/api/asr/transcribe', upload.single('audio'), async (request, response) => {
  try {
    response.json(await transcribeAudio(request.file, config));
  } catch (error) {
    response.status(502).json({ error: error instanceof Error ? error.message : 'transcription failed' });
  }
});

app.listen(config.port, () => {
  console.log(`XZ_APP server listening on http://localhost:${config.port}`);
});
