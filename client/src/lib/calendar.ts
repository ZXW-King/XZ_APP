import type { Plan, ReminderChannel } from '../types';
import { getWeekRange, isDateInRange } from './dates';

interface DayAgendaItem extends Plan {
  startMinutes: number;
}

interface DayCellSummary {
  count: number;
  conflictCount: number;
  reminderCount: number;
}

export interface WeekMatrix {
  days: string[];
  rows: Array<{
    hour: number;
    label: string;
    cells: Plan[][];
  }>;
}

export interface MonthSummary {
  month: string;
  days: Record<string, DayCellSummary>;
  grid: Array<Array<string | null>>;
}

export interface ReminderQueueItem {
  planId: string;
  title: string;
  dueAt: string;
  minutesLeft: number;
  date: string;
  startTime: string;
  channel: ReminderChannel;
}

function parseDateTime(date: string, time: string): number {
  return new Date(`${date}T${time}:00`).getTime();
}

function parseTimeMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, daysToAdd: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + daysToAdd);
  return next;
}

function startOfMonth(month: string): Date {
  return new Date(`${month}-01T00:00:00`);
}

function startOfWeek(referenceDate: string): Date {
  const weekRange = getWeekRange(referenceDate);
  return new Date(`${weekRange.start}T00:00:00`);
}

function sortPlans(plans: Plan[]): Plan[] {
  return [...plans].sort((a, b) => parseDateTime(a.date, a.startTime) - parseDateTime(b.date, b.startTime));
}

export function buildDayAgenda(plans: Plan[], date: string): DayAgendaItem[] {
  return sortPlans(
    plans.filter((plan) => plan.date === date && plan.status !== 'cancelled')
  ).map((plan) => ({
    ...plan,
    startMinutes: parseTimeMinutes(plan.startTime)
  }));
}

export function buildWeekMatrix(plans: Plan[], referenceDate: string): WeekMatrix {
  const start = startOfWeek(referenceDate);
  const days = Array.from({ length: 7 }, (_, index) => formatDate(addDays(start, index)));
  const rows = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${`${hour}`.padStart(2, '0')}:00`,
    cells: days.map((day) =>
      sortPlans(plans.filter((plan) => plan.date === day && plan.status !== 'cancelled' && parseTimeMinutes(plan.startTime) <= hour * 60 && parseTimeMinutes(plan.endTime) > hour * 60))
    )
  }));

  return { days, rows };
}

export function buildMonthSummary(plans: Plan[], month: string): MonthSummary {
  const monthStart = startOfMonth(month);
  const monthNumber = monthStart.getMonth();
  const gridStart = addDays(monthStart, -(monthStart.getDay() === 0 ? 6 : monthStart.getDay() - 1));
  const days: Record<string, DayCellSummary> = {};
  const grid: Array<Array<string | null>> = [];

  for (let week = 0; week < 6; week += 1) {
    const row: Array<string | null> = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const current = addDays(gridStart, week * 7 + dayIndex);
      const date = formatDate(current);
      if (current.getMonth() !== monthNumber) {
        row.push(null);
        continue;
      }

      const items = plans.filter((plan) => plan.date === date && plan.status !== 'cancelled');
      days[date] = {
        count: items.length,
        conflictCount: 0,
        reminderCount: items.filter((plan) => plan.reminderEnabled).length
      };
      row.push(date);
    }
    grid.push(row);
  }

  const overlapping = new Map<string, number>();
  for (let i = 0; i < plans.length; i += 1) {
    for (let j = i + 1; j < plans.length; j += 1) {
      const a = plans[i];
      const b = plans[j];
      if (a.status === 'cancelled' || b.status === 'cancelled') continue;
      if (a.ownerId !== b.ownerId || a.date !== b.date) continue;
      if (!(parseTimeMinutes(a.startTime) < parseTimeMinutes(b.endTime) && parseTimeMinutes(b.startTime) < parseTimeMinutes(a.endTime))) continue;
      overlapping.set(a.date, (overlapping.get(a.date) ?? 0) + 1);
    }
  }

  Object.entries(days).forEach(([date, summary]) => {
    summary.conflictCount = overlapping.get(date) ?? 0;
  });

  return { month, days, grid };
}

export function buildReminderQueue(plans: Plan[], nowIso: string): ReminderQueueItem[] {
  const now = new Date(nowIso).getTime();
  const upperBound = now + 24 * 60 * 60 * 1000;

  return sortPlans(plans)
    .filter((plan) => plan.reminderEnabled && plan.status !== 'cancelled' && plan.status !== 'done')
    .map((plan) => {
      const dueAt = parseDateTime(plan.date, plan.startTime) - plan.reminderMinutesBefore * 60 * 1000;
      return {
        planId: plan.id,
        title: plan.title,
        dueAt: new Date(dueAt).toISOString(),
        minutesLeft: Math.round((dueAt - now) / 60000),
        date: plan.date,
        startTime: plan.startTime,
        channel: plan.reminderChannel
      };
    })
    .filter((item) => new Date(item.dueAt).getTime() <= upperBound)
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export function getCurrentTimeLine(nowIso: string): string {
  const date = new Date(nowIso);
  return `${`${date.getHours()}`.padStart(2, '0')}:${`${date.getMinutes()}`.padStart(2, '0')}`;
}

export function getWeekDays(referenceDate: string): string[] {
  return buildWeekMatrix([], referenceDate).days;
}

export function isDateInMonth(date: string, month: string): boolean {
  return isDateInRange(date, `${month}-01`, `${month}-31`);
}
