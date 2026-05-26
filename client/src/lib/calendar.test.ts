import { describe, expect, it } from 'vitest';
import type { Plan } from '../types';
import { buildDayAgenda, buildMonthSummary, buildReminderQueue, buildWeekMatrix, getCurrentTimeLine } from './calendar';

const basePlan: Plan = {
  id: 'p1',
  title: '请假看球赛',
  date: '2026-05-29',
  startTime: '15:00',
  endTime: '17:00',
  ownerId: 'dad',
  relatedMemberIds: ['son'],
  tag: '活动',
  priority: 'high',
  status: 'pending',
  notes: '',
  reminderEnabled: true,
  reminderMinutesBefore: 30,
  reminderChannel: 'in-app',
  createdAt: '2026-05-26T00:00:00.000Z',
  updatedAt: '2026-05-26T00:00:00.000Z'
};

function plan(overrides: Partial<Plan>): Plan {
  return { ...basePlan, ...overrides };
}

describe('calendar helpers', () => {
  it('builds a day agenda ordered by time', () => {
    expect(buildDayAgenda([plan({ id: 'p2', startTime: '10:00', endTime: '11:00' }), basePlan], '2026-05-29')[0].id).toBe('p2');
  });

  it('builds a week matrix with 7 days', () => {
    expect(buildWeekMatrix([basePlan], '2026-05-26').days).toHaveLength(7);
  });

  it('builds a month summary with counts and conflicts', () => {
    const summary = buildMonthSummary([basePlan, plan({ id: 'p3', startTime: '15:30', endTime: '16:30' })], '2026-05');
    expect(summary.days['2026-05-29'].count).toBe(2);
    expect(summary.days['2026-05-29'].conflictCount).toBe(1);
  });

  it('builds a reminder queue sorted by due time', () => {
    const queue = buildReminderQueue([basePlan], '2026-05-29T14:20:00.000Z');
    expect(queue).toHaveLength(1);
    expect(queue[0].planId).toBe('p1');
  });

  it('formats the current time line', () => {
    expect(getCurrentTimeLine('2026-05-29T09:05:00')).toBe('09:05');
  });
});
