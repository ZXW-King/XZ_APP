import { describe, expect, it } from 'vitest';
import type { Plan } from '../types';
import { findConflictGroups, plansOverlap } from './conflicts';

const basePlan: Plan = {
  id: 'a',
  title: 'A',
  date: '2026-05-26',
  startTime: '10:00',
  endTime: '11:00',
  ownerId: 'dad',
  relatedMemberIds: [],
  tag: '测试',
  priority: 'normal',
  status: 'active',
  notes: '',
  reminderEnabled: false,
  reminderMinutesBefore: 0,
  reminderChannel: 'in-app',
  createdAt: '2026-05-26T00:00:00.000Z',
  updatedAt: '2026-05-26T00:00:00.000Z'
};

function plan(overrides: Partial<Plan>): Plan {
  return { ...basePlan, ...overrides };
}

describe('plansOverlap', () => {
  it('detects overlapping time ranges for the same owner and date', () => {
    expect(plansOverlap(basePlan, plan({ id: 'b', startTime: '10:30', endTime: '11:30' }))).toBe(true);
  });

  it('ignores adjacent time ranges', () => {
    expect(plansOverlap(basePlan, plan({ id: 'b', startTime: '11:00', endTime: '12:00' }))).toBe(false);
  });

  it('ignores different owners, dates, and cancelled plans', () => {
    expect(plansOverlap(basePlan, plan({ id: 'b', ownerId: 'mom', startTime: '10:30', endTime: '11:30' }))).toBe(false);
    expect(plansOverlap(basePlan, plan({ id: 'b', date: '2026-05-27', startTime: '10:30', endTime: '11:30' }))).toBe(false);
    expect(plansOverlap(basePlan, plan({ id: 'b', status: 'cancelled', startTime: '10:30', endTime: '11:30' }))).toBe(false);
  });
});

describe('findConflictGroups', () => {
  it('groups conflicting plans and lists unique plan ids', () => {
    const groups = findConflictGroups([
      basePlan,
      plan({ id: 'b', startTime: '10:30', endTime: '11:30' }),
      plan({ id: 'c', startTime: '13:00', endTime: '14:00' })
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].planIds).toEqual(['a', 'b']);
  });
});
