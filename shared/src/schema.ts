export type PlanStatus = 'draft' | 'pending' | 'active' | 'in_progress' | 'done' | 'cancelled';
export type PlanPriority = 'low' | 'normal' | 'high';

export interface MemberSummary {
  id: string;
  name: string;
  role: string;
}

export interface StructuredPlanDraft {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  ownerId: string;
  relatedMemberIds: string[];
  tag: string;
  priority: PlanPriority;
  status: PlanStatus;
  notes: string;
}

export interface ParsePlanRequest {
  text: string;
  members: MemberSummary[];
  referenceDate: string;
}

export interface ParsePlanResponse {
  draft: StructuredPlanDraft;
  summary: string;
  confidence: number;
  missingFields: string[];
}

export interface AsrResponse {
  text: string;
  provider: string;
}

export interface HealthResponse {
  ok: boolean;
  llmProvider: string;
  asrProvider: string;
}

export function normalizeConfidence(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function isPlanDraft(value: unknown): value is StructuredPlanDraft {
  const draft = value as StructuredPlanDraft;
  return Boolean(
    draft &&
    typeof draft.title === 'string' &&
    typeof draft.date === 'string' &&
    typeof draft.startTime === 'string' &&
    typeof draft.endTime === 'string' &&
    typeof draft.ownerId === 'string' &&
    Array.isArray(draft.relatedMemberIds) &&
    typeof draft.tag === 'string' &&
    ['low', 'normal', 'high'].includes(draft.priority) &&
    ['draft', 'pending', 'active', 'in_progress', 'done', 'cancelled'].includes(draft.status) &&
    typeof draft.notes === 'string'
  );
}
