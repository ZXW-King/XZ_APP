import { describe, expect, it } from 'vitest';
import type { Plan } from '../types';
import { getWeekRange, isDateInRange } from './dates';
import { calculateWeeklyStats } from './stats';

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

describe('date helpers', () => {
  it('calculates a Monday to Sunday week range', () => {
    expect(getWeekRange('2026-05-26')).toEqual({ start: '2026-05-25', end: '2026-05-31' });
    expect(isDateInRange('2026-05-31', '2026-05-25', '2026-05-31')).toBe(true);
    expect(isDateInRange('2026-06-01', '2026-05-25', '2026-05-31')).toBe(false);
  });
});

describe('calculateWeeklyStats', () => {
  it('counts weekly plans, completion rate, conflicts, and pending plans', () => {
    const stats = calculateWeeklyStats(
      [
        plan({ id: 'a', status: 'done' }),
        plan({ id: 'b', status: 'pending' }),
        plan({ id: 'c', status: 'cancelled' }),
        plan({ id: 'd', date: '2026-06-02', status: 'done' })
      ],
      [{ id: 'dad:2026-05-26', ownerId: 'dad', date: '2026-05-26', planIds: ['a', 'b'] }],
      '2026-05-26'
    );

    expect(stats.weeklyPlanCount).toBe(3);
    expect(stats.completionRate).toBe(50);
    expect(stats.conflictCount).toBe(1);
    expect(stats.pendingCount).toBe(1);
  });

  it('returns 0 completion rate when there are no active weekly plans', () => {
    const stats = calculateWeeklyStats([plan({ status: 'cancelled' })], [], '2026-05-26');
    expect(stats.completionRate).toBe(0);
  });
});
