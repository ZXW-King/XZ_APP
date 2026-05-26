# XZ_APP Calendar Workspace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the current family planning workspace into a timetable-style calendar app with day/week/month views, reminder support, and a dynamic activity feed, then commit and push the result to the configured remote repository.

**Architecture:** Keep the existing React/Vite/Express monorepo structure and layer a pure calendar domain module into the client. The client remains the UI owner and stores plans locally, while the new calendar helpers compute day/week/month placements, reminder queues, and activity ordering for the timetable board, reminder panel, and waterfall feed.

**Tech Stack:** React, TypeScript, Vite, Vitest, localStorage, CSS, Git.

---

## File Structure

- Modify `client/src/types.ts`: add reminder fields and calendar view types.
- Modify `client/src/data/seed.ts`: seed reminder defaults and sample reminder values.
- Modify `client/src/App.tsx`: switch workspace to day/week/month modes and wire calendar helpers.
- Modify `client/src/styles.css`: redraw the UI as a timetable workspace with dynamic activity feed.
- Create `client/src/lib/calendar.ts`: pure helpers for agenda, week grid, month summary, reminders, and feed ordering.
- Create `client/src/lib/calendar.test.ts`: unit tests for timetable and reminder calculations.
- Create `client/src/components/CalendarWorkspace.tsx`: orchestration shell for the new schedule layout.
- Create `client/src/components/CalendarView.tsx`: day/week/month view renderer.
- Create `client/src/components/ActivityFeed.tsx`: waterfall-style urgent activity surface.
- Create `client/src/components/ReminderPanel.tsx`: reminder configuration and due-soon list.
- Modify `client/src/components/PlanForm.tsx`: add reminder fields to the plan editor.
- Modify `client/src/components/Timeline.tsx`: adapt plan cards for timetable placement and reminders.
- Modify `client/src/components/AttentionPanel.tsx`: host the intake, reminders, and conflicts inside the new right rail.
- Modify `client/src/lib/storage.ts`: persist reminder fields without breaking existing data.

---

### Task 1: Extend the Plan Model for Reminders and Calendar Views

**Files:**
- Modify: `client/src/types.ts`
- Modify: `client/src/data/seed.ts`
- Modify: `client/src/lib/storage.ts`
- Modify: `client/src/components/PlanForm.tsx`

- [ ] **Step 1: Update the plan type**

Add these fields to `Plan` in `client/src/types.ts`:

```ts
export type CalendarView = 'day' | 'week' | 'month';
export type ReminderMinutesBefore = 0 | 5 | 15 | 30 | 60 | 120;
export type ReminderChannel = 'in-app' | 'browser';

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
```

- [ ] **Step 2: Seed reminder defaults**

Update `client/src/data/seed.ts` so sample plans include reminder values:

```ts
reminderEnabled: true,
reminderMinutesBefore: 30,
reminderChannel: 'in-app'
```

Use one sample with reminder disabled and one with reminder enabled so the UI can show both states.

- [ ] **Step 3: Preserve old saved data**

Update `client/src/lib/storage.ts` so `loadAppState()` upgrades older plans by filling missing reminder fields:

```ts
const upgradedPlans = state.plans.map((plan) => ({
  reminderEnabled: false,
  reminderMinutesBefore: 0,
  reminderChannel: 'in-app',
  ...plan
}));
```

This keeps older localStorage data usable.

- [ ] **Step 4: Add reminder fields to the form**

Update `client/src/components/PlanForm.tsx` with these controls:

```tsx
<fieldset>
  <legend>提醒</legend>
  <label>
    <input
      type="checkbox"
      checked={draft.reminderEnabled}
      onChange={(event) => update('reminderEnabled', event.target.checked)}
    />
    启用提醒
  </label>
  <label>
    提前多久
    <select
      value={draft.reminderMinutesBefore}
      onChange={(event) => update('reminderMinutesBefore', Number(event.target.value) as ReminderMinutesBefore)}
      disabled={!draft.reminderEnabled}
    >
      <option value={0}>不提醒</option>
      <option value={5}>5 分钟</option>
      <option value={15}>15 分钟</option>
      <option value={30}>30 分钟</option>
      <option value={60}>60 分钟</option>
      <option value={120}>120 分钟</option>
    </select>
  </label>
  <label>
    通知方式
    <select
      value={draft.reminderChannel}
      onChange={(event) => update('reminderChannel', event.target.value as ReminderChannel)}
      disabled={!draft.reminderEnabled}
    >
      <option value="in-app">仅应用内</option>
      <option value="browser">浏览器通知</option>
    </select>
  </label>
</fieldset>
```

- [ ] **Step 5: Verify build shape**

Run: `npm run build`

Expected: the compiler accepts the extended plan type and the app still builds.

---

### Task 2: Add Calendar Computation Helpers and Tests

**Files:**
- Create: `client/src/lib/calendar.ts`
- Create: `client/src/lib/calendar.test.ts`

- [ ] **Step 1: Write failing tests**

Create `client/src/lib/calendar.test.ts` with tests covering:

```ts
import { describe, expect, it } from 'vitest';
import { buildDayAgenda, buildMonthSummary, buildReminderQueue, buildWeekMatrix } from './calendar';
import type { Plan } from '../types';

const plans: Plan[] = [
  {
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
  }
];

describe('calendar helpers', () => {
  it('builds a day agenda ordered by time', () => {
    expect(buildDayAgenda(plans, '2026-05-29')).toHaveLength(1);
  });

  it('builds a week matrix with day columns and minute rows', () => {
    expect(buildWeekMatrix(plans, '2026-05-26').days).toHaveLength(7);
  });

  it('builds a month summary with counts', () => {
    const summary = buildMonthSummary(plans, '2026-05');
    expect(summary.days['2026-05-29'].count).toBe(1);
  });

  it('builds a reminder queue for due soon items', () => {
    const queue = buildReminderQueue(plans, '2026-05-29T14:35:00.000Z');
    expect(queue[0].planId).toBe('p1');
  });
});
```

- [ ] **Step 2: Run the new tests and confirm they fail**

Run: `npm test -- client/src/lib/calendar.test.ts`

Expected: fail because `client/src/lib/calendar.ts` does not exist yet.

- [ ] **Step 3: Implement calendar helpers**

Create `client/src/lib/calendar.ts` with these exported functions:

```ts
export function buildDayAgenda(plans: Plan[], date: string): Plan[];
export function buildWeekMatrix(plans: Plan[], referenceDate: string): { days: string[]; rows: Array<{ time: string; cells: Array<Plan[]> }> };
export function buildMonthSummary(plans: Plan[], month: string): { days: Record<string, { count: number; conflictCount: number; reminderCount: number }> };
export function buildReminderQueue(plans: Plan[], nowIso: string): Array<{ planId: string; title: string; dueAt: string; minutesLeft: number }>;
export function getCurrentTimeLine(nowIso: string): string;
```

Implementation rules:

- Day agenda sorts by start time.
- Week matrix returns Monday through Sunday columns based on the reference date.
- Month summary groups by `YYYY-MM` and counts plans per day.
- Reminder queue includes only `reminderEnabled` plans whose reminder time is due within the next 24 hours or already due.
- `getCurrentTimeLine()` returns a `HH:MM` string suitable for highlighting the current line.

- [ ] **Step 4: Make the tests pass**

Run: `npm test -- client/src/lib/calendar.test.ts`

Expected: pass.

- [ ] **Step 5: Verify the rest of the suite**

Run: `npm test`

Expected: existing tests plus calendar tests pass.

---

### Task 3: Add Calendar Workspace Components

**Files:**
- Create: `client/src/components/CalendarWorkspace.tsx`
- Create: `client/src/components/CalendarView.tsx`
- Create: `client/src/components/ActivityFeed.tsx`
- Create: `client/src/components/ReminderPanel.tsx`
- Modify: `client/src/App.tsx`

- [ ] **Step 1: Create the calendar workspace shell**

`CalendarWorkspace` should accept:

```ts
view: CalendarView;
plans: Plan[];
members: FamilyMember[];
selectedDate: string;
onViewChange: (view: CalendarView) => void;
onDateChange: (date: string) => void;
onEditPlan: (plan: Plan) => void;
onNewPlan: () => void;
```

It should lay out:

- Header row with view switcher and today button.
- Main calendar surface.
- Right rail with reminder panel and waterfall activity feed.

- [ ] **Step 2: Implement the day/week/month renderer**

`CalendarView` should render:

- Day: dense agenda list and time axis.
- Week: timetable grid.
- Month: compact calendar grid with badges.

The week view should place plans on a grid with rows based on hour slots and columns based on day.

- [ ] **Step 3: Implement the waterfall feed**

`ActivityFeed` should order items by urgency:

```ts
type ActivityItem =
  | { kind: 'reminder'; title: string; detail: string; priority: 'high' | 'normal' }
  | { kind: 'draft'; title: string; detail: string; priority: 'normal' }
  | { kind: 'conflict'; title: string; detail: string; priority: 'high' }
  | { kind: 'done'; title: string; detail: string; priority: 'low' };
```

Animate feed item entrance with staggered opacity/translate transitions.

- [ ] **Step 4: Implement the reminder panel**

`ReminderPanel` should show:

- A due-soon list.
- Reminder badges and the next reminder time.
- A checkbox or switch to request browser notifications if supported.

- [ ] **Step 5: Wire into `App.tsx`**

Replace the current panel composition with the calendar workspace while preserving:

- AI intake.
- Member filtering.
- Conflict panel.
- Manual plan creation.

The default selected view should be `week`.

- [ ] **Step 6: Verify the workspace still opens**

Run: `npm run build`

Expected: build succeeds after the new components are wired in.

---

### Task 4: Redesign Styles for the Timetable Workspace

**Files:**
- Modify: `client/src/styles.css`

- [ ] **Step 1: Replace panel-stacking layout with timetable layout**

Use a stronger visual system:

- Deep teal header.
- Warm paper-like background.
- Clear grid lines.
- Fixed header bars for day/week/month.
- Transparent or lightly elevated cards.

- [ ] **Step 2: Add timetable-specific styles**

Define CSS for:

- Day agenda rows.
- Week grid columns and time gutter.
- Month cells with item counts.
- Current time indicator.
- Reminder badges.
- Waterfall feed stagger styling.

- [ ] **Step 3: Add motion**

Use simple transitions:

- `opacity`.
- `transform`.
- color changes for hover/focus.

Keep motion duration in the `150ms` to `220ms` range and respect layout clarity.

- [ ] **Step 4: Add mobile fallback**

At narrow widths:

- Week view becomes scrollable or stacks into agenda cards.
- Right rail collapses below the main view.
- Feed remains visible but compact.

- [ ] **Step 5: Verify visual build**

Run: `npm run build`

Expected: the new stylesheet compiles cleanly.

---

### Task 5: Browser Verification, Commit, and Push

**Files:**
- No new source files expected unless verification finds defects.

- [ ] **Step 1: Run tests**

Run: `npm test`

Expected: all unit tests pass, including calendar helpers.

- [ ] **Step 2: Start the app**

Run: `npm run dev`

Expected: client and server start successfully.

- [ ] **Step 3: Browser-check desktop and mobile**

Verify:

- Week view is the default and looks like a timetable.
- Day and month switches work.
- Dynamic waterfall feed is visible.
- Reminder badges render.
- AI intake still opens the confirmation flow.
- Mobile layout stays readable.

- [ ] **Step 4: Commit the changes**

Run:

```bash
git add .
git commit -m "feat: redesign schedule workspace"
```

Expected: commit succeeds on the current branch.

- [ ] **Step 5: Push to remote**

Run:

```bash
git push origin main
```

Expected: remote `origin` accepts the push and tracks the branch.

- [ ] **Step 6: Verify remote state**

Run:

```bash
git status --short
git log --oneline -1
```

Expected: clean status and the latest commit is the redesign commit.

---

## Self-Review

Spec coverage:

- Day/week/month views: Tasks 2 and 3.
- Timetable-style workspace: Tasks 3 and 4.
- Waterfall/dynamic display: Task 3.
- Reminder fields and UI: Task 1 and Task 3.
- Mobile polish: Task 4.
- Remote push: Task 5.

Placeholder scan:

- The plan avoids vague placeholders. The only flexible part is implementation detail inside explicitly named pure helpers and components.

Type consistency:

- `CalendarView`, `ReminderMinutesBefore`, and `ReminderChannel` are introduced in Task 1 and reused in later tasks.
- The calendar helper return shapes are explicit and referenced by the components that consume them.

