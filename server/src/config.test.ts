import { describe, expect, it } from 'vitest';
import { loadConfig } from './config';

describe('loadConfig', () => {
  it('defaults to mock providers', () => {
    const config = loadConfig({});
    expect(config.llm.provider).toBe('mock');
    expect(config.asr.provider).toBe('mock');
    expect(config.port).toBe(8787);
  });

  it('reads openai-compatible llm configuration', () => {
    const config = loadConfig({
      PORT: '9000',
      LLM_PROVIDER: 'openai-compatible',
      LLM_BASE_URL: 'https://api.deepseek.com',
      LLM_API_KEY: 'key',
      LLM_MODEL: 'deepseek-chat',
      ASR_PROVIDER: 'http',
      ASR_ENDPOINT: 'http://localhost:9001/asr',
      ASR_API_KEY: 'asr-key'
    });

    expect(config.port).toBe(9000);
    expect(config.llm.provider).toBe('openai-compatible');
    expect(config.llm.apiKey).toBe('key');
    expect(config.asr.provider).toBe('http');
    expect(config.asr.endpoint).toBe('http://localhost:9001/asr');
  });
});
