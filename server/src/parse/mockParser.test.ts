import { describe, expect, it } from 'vitest';
import { parsePlanWithRules } from './mockParser';

const members = [
  { id: 'dad', name: '爸爸', role: '容器创建者' },
  { id: 'mom', name: '妈妈', role: '普通成员' },
  { id: 'son', name: '儿子', role: '普通成员' }
];

describe('parsePlanWithRules', () => {
  it('extracts owner, related member, Friday afternoon time, and plan content', () => {
    const result = parsePlanWithRules({
      text: '周五下午三点爸爸请假看儿子篮球赛',
      members,
      referenceDate: '2026-05-26'
    });

    expect(result.draft.ownerId).toBe('dad');
    expect(result.draft.relatedMemberIds).toEqual(['son']);
    expect(result.draft.date).toBe('2026-05-29');
    expect(result.draft.startTime).toBe('15:00');
    expect(result.draft.endTime).toBe('17:00');
    expect(result.draft.priority).toBe('high');
    expect(result.draft.title).toBe('请假看儿子篮球赛');
    expect(result.missingFields).toEqual([]);
  });
});
