export type LlmProvider = 'mock' | 'openai-compatible';
export type AsrProvider = 'mock' | 'http';

export interface AppConfig {
  port: number;
  llm: {
    provider: LlmProvider;
    baseUrl: string;
    apiKey: string;
    model: string;
  };
  asr: {
    provider: AsrProvider;
    endpoint: string;
    apiKey: string;
  };
}

function provider<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    port: Number(env.PORT || 8787),
    llm: {
      provider: provider(env.LLM_PROVIDER, ['mock', 'openai-compatible'] as const, 'mock'),
      baseUrl: env.LLM_BASE_URL || 'https://api.deepseek.com',
      apiKey: env.LLM_API_KEY || '',
      model: env.LLM_MODEL || 'deepseek-chat'
    },
    asr: {
      provider: provider(env.ASR_PROVIDER, ['mock', 'http'] as const, 'mock'),
      endpoint: env.ASR_ENDPOINT || '',
      apiKey: env.ASR_API_KEY || ''
    }
  };
}
