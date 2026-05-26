import { isPlanDraft, normalizeConfidence, type ParsePlanRequest, type ParsePlanResponse } from '../../../shared/src/schema';
import type { AppConfig } from '../config';
import { parsePlanWithRules } from '../parse/mockParser';

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
}

export async function parsePlan(request: ParsePlanRequest, config: AppConfig): Promise<ParsePlanResponse> {
  if (config.llm.provider === 'mock') {
    return parsePlanWithRules(request);
  }

  if (!config.llm.apiKey) {
    throw new Error('LLM_API_KEY is required when LLM_PROVIDER=openai-compatible');
  }

  const response = await fetch(`${config.llm.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.llm.apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.llm.model,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: '你是家庭计划解析器。只返回 JSON，字段为 draft、summary、confidence、missingFields。draft 必须包含 title,date,startTime,endTime,ownerId,relatedMemberIds,tag,priority,status,notes。'
        },
        {
          role: 'user',
          content: JSON.stringify(request)
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`LLM provider returned ${response.status}`);
  }

  const data = await response.json() as ChatCompletionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('LLM provider returned empty content');

  const parsed = JSON.parse(content) as ParsePlanResponse;
  if (!isPlanDraft(parsed.draft)) {
    throw new Error('LLM provider returned an invalid plan draft');
  }

  return {
    draft: parsed.draft,
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    confidence: normalizeConfidence(Number(parsed.confidence)),
    missingFields: Array.isArray(parsed.missingFields) ? parsed.missingFields.map(String) : []
  };
}
