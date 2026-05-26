import type { ConflictGroup } from './conflicts';
import { getWeekRange, isDateInRange } from './dates';
import type { Plan } from '../types';

export interface WeeklyStats {
  weeklyPlanCount: number;
  completionRate: number;
  conflictCount: number;
  pendingCount: number;
}

export function calculateWeeklyStats(plans: Plan[], conflictGroups: ConflictGroup[], referenceDate: string): WeeklyStats {
  const { start, end } = getWeekRange(referenceDate);
  const weeklyPlans = plans.filter((plan) => isDateInRange(plan.date, start, end));
  const nonCancelled = weeklyPlans.filter((plan) => plan.status !== 'cancelled');
  const done = nonCancelled.filter((plan) => plan.status === 'done');

  return {
    weeklyPlanCount: weeklyPlans.length,
    completionRate: nonCancelled.length === 0 ? 0 : Math.round((done.length / nonCancelled.length) * 100),
    conflictCount: conflictGroups.filter((group) => isDateInRange(group.date, start, end)).length,
    pendingCount: weeklyPlans.filter((plan) => plan.status === 'pending').length
  };
}
