export type PlanStatus = 'draft' | 'pending' | 'active' | 'in_progress' | 'done' | 'cancelled';

export type PlanPriority = 'low' | 'normal' | 'high';

export type DateFilter = 'today' | 'week';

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
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  familyName: string;
  members: FamilyMember[];
  templates: PlanTemplate[];
  plans: Plan[];
}
