import type { AsrResponse } from '../../../shared/src/schema';
import type { AppConfig } from '../config';

export async function transcribeAudio(file: Express.Multer.File | undefined, config: AppConfig): Promise<AsrResponse> {
  if (config.asr.provider === 'mock') {
    return {
      text: '周五下午三点爸爸请假看儿子篮球赛',
      provider: 'mock'
    };
  }

  if (!config.asr.endpoint) {
    throw new Error('ASR_ENDPOINT is required when ASR_PROVIDER=http');
  }
  if (!file) {
    throw new Error('audio file is required');
  }

  const formData = new FormData();
  formData.append('audio', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'audio.webm');

  const response = await fetch(config.asr.endpoint, {
    method: 'POST',
    headers: config.asr.apiKey ? { Authorization: `Bearer ${config.asr.apiKey}` } : undefined,
    body: formData
  });

  if (!response.ok) {
    throw new Error(`ASR provider returned ${response.status}`);
  }

  const data = await response.json() as { text?: string; transcript?: string };
  const text = data.text || data.transcript || '';
  if (!text) throw new Error('ASR provider returned empty text');

  return {
    text,
    provider: 'http'
  };
}
