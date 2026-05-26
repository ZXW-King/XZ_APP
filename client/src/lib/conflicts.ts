import type { Plan } from '../types';

export interface ConflictGroup {
  id: string;
  ownerId: string;
  date: string;
  planIds: string[];
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function plansOverlap(a: Plan, b: Plan): boolean {
  if (a.id === b.id) return false;
  if (a.ownerId !== b.ownerId) return false;
  if (a.date !== b.date) return false;
  if (a.status === 'cancelled' || b.status === 'cancelled') return false;

  return toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);
}

export function findConflictGroups(plans: Plan[]): ConflictGroup[] {
  const groups = new Map<string, Set<string>>();

  for (let i = 0; i < plans.length; i += 1) {
    for (let j = i + 1; j < plans.length; j += 1) {
      const first = plans[i];
      const second = plans[j];

      if (!plansOverlap(first, second)) continue;

      const key = `${first.ownerId}:${first.date}`;
      const group = groups.get(key) ?? new Set<string>();
      group.add(first.id);
      group.add(second.id);
      groups.set(key, group);
    }
  }

  return Array.from(groups.entries()).map(([key, planIds]) => {
    const [ownerId, date] = key.split(':');
    return {
      id: key,
      ownerId,
      date,
      planIds: Array.from(planIds).sort()
    };
  });
}

export function getConflictingPlanIds(groups: ConflictGroup[]): Set<string> {
  return new Set(groups.flatMap((group) => group.planIds));
}
