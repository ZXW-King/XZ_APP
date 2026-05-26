import { describe, expect, it } from 'vitest';
import { isPlanDraft, normalizeConfidence } from './schema';

describe('shared schema', () => {
  it('validates a complete plan draft', () => {
    expect(isPlanDraft({
      title: '请假看儿子篮球赛',
      date: '2026-05-29',
      startTime: '15:00',
      endTime: '17:00',
      ownerId: 'dad',
      relatedMemberIds: ['son'],
      tag: '活动',
      priority: 'high',
      status: 'pending',
      notes: '确认请假流程'
    })).toBe(true);
  });

  it('normalizes confidence into a 0-1 range', () => {
    expect(normalizeConfidence(2)).toBe(1);
    expect(normalizeConfidence(-1)).toBe(0);
  });
});
