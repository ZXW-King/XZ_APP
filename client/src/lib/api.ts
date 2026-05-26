import type { AsrResponse, HealthResponse, ParsePlanRequest, ParsePlanResponse } from '../../../shared/src/schema';

async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof data?.error === 'string' ? data.error : `请求失败：${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch('/api/health');
  return readJson<HealthResponse>(response);
}

export async function parsePlanText(request: ParsePlanRequest): Promise<ParsePlanResponse> {
  const response = await fetch('/api/ai/parse-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });
  return readJson<ParsePlanResponse>(response);
}

export async function transcribeAudio(audio: Blob): Promise<AsrResponse> {
  const form = new FormData();
  form.append('audio', audio, 'family-plan.webm');
  const response = await fetch('/api/asr/transcribe', {
    method: 'POST',
    body: form
  });
  return readJson<AsrResponse>(response);
}
