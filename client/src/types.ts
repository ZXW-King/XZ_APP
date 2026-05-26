export type PlanStatus = 'draft' | 'pending' | 'active' | 'in_progress' | 'done' | 'cancelled';

export type PlanPriority = 'low' | 'normal' | 'high';

export type CalendarView = 'day' | 'week' | 'month';

export type ReminderMinutesBefore = 0 | 5 | 15 | 30 | 60 | 120;

export type ReminderChannel = 'in-app' | 'browser';

export interface FamilyMember {
  id: string;
  name: string;
  role: string;
  color: string;
}

export interface PlanTemplate {
  id: string;
  name: string;
  title: string;
  tag: string;
  durationMinutes: number;
  priority: PlanPriority;
  notes: string;
}

export interface Plan {
  id: string;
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
  reminderEnabled: boolean;
  reminderMinutesBefore: ReminderMinutesBefore;
  reminderChannel: ReminderChannel;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  familyName: string;
  members: FamilyMember[];
  templates: PlanTemplate[];
  plans: Plan[];
}
