# XZ-APP Web MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first React Web app for family plan management with members, templates, timeline, conflict highlighting, role filtering, status progression, weekly metrics, and browser persistence.

**Architecture:** The app is a Vite + React + TypeScript single-page application. Domain logic lives in pure utility modules (`conflicts`, `stats`) and storage is isolated behind a localStorage adapter so UI components do not depend directly on persistence mechanics. Top-level state is held in `App.tsx`, with focused presentational components under `src/components`.

**Tech Stack:** Vite, React, TypeScript, Vitest, localStorage, plain CSS.

---

## File Structure

- Create `package.json`: scripts and dependencies for Vite, React, TypeScript, Vitest.
- Create `index.html`: Vite HTML entry.
- Create `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`: TypeScript and test configuration.
- Create `src/main.tsx`: React bootstrap.
- Create `src/App.tsx`: top-level state, actions, derived data, layout composition.
- Create `src/types.ts`: domain model and status/priority types.
- Create `src/data/seed.ts`: default members, templates, sample plans, initial app state.
- Create `src/lib/dates.ts`: date helpers used by stats and UI.
- Create `src/lib/conflicts.ts`: pure overlap and conflict grouping logic.
- Create `src/lib/conflicts.test.ts`: conflict unit tests.
- Create `src/lib/stats.ts`: pure weekly metrics logic.
- Create `src/lib/stats.test.ts`: stats unit tests.
- Create `src/lib/storage.ts`: localStorage load/save/reset adapter.
- Create `src/components/MemberPanel.tsx`: family container and member management.
- Create `src/components/PlanForm.tsx`: add/edit plan form and validation.
- Create `src/components/TemplateBar.tsx`: quick template actions.
- Create `src/components/Timeline.tsx`: merged timeline and plan cards.
- Create `src/components/AttentionPanel.tsx`: related plans, conflicts, pending items.
- Create `src/components/Metrics.tsx`: weekly metric tiles.
- Create `src/styles.css`: responsive workspace styling.

Current workspace note: `/home/zhang/workspaces/code/codexIDE/.git` is an empty directory, so `git status` fails. Commit steps in this plan are replaced with `git status --short || true` until a valid repository is initialized.

---

### Task 1: Scaffold React, TypeScript, and Test Tooling

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create package and config files**

Create `package.json`:

```json
{
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "preview": "vite preview --host 0.0.0.0"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^5.0.0",
    "vite": "^7.0.0",
    "typescript": "^5.8.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "vitest": "^3.2.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "jsdom": "^26.0.0"
  }
}
```

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>XZ-APP 家庭计划容器</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

Create `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true
  }
});
```

- [ ] **Step 2: Create temporary app shell**

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <h1>XZ-APP 家庭计划容器</h1>
      <p>开发中：家庭计划工作台</p>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  color: #1f2933;
  background: #f4f7f6;
  font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
}

button,
input,
select,
textarea {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  padding: 24px;
}
```

- [ ] **Step 3: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created. If network access is blocked, rerun with escalation.

- [ ] **Step 4: Verify scaffold**

Run: `npm run build`

Expected: TypeScript succeeds and Vite writes a `dist` directory.

- [ ] **Step 5: Status check**

Run: `git status --short || true`

Expected: current workspace may print `fatal: not a git repository`; continue without commit.

---

### Task 2: Define Domain Types and Seed Data

**Files:**
- Create: `src/types.ts`
- Create: `src/data/seed.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add domain types**

Create `src/types.ts`:

```ts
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
```

- [ ] **Step 2: Add seed data**

Create `src/data/seed.ts`:

```ts
import type { AppState, PlanTemplate } from '../types';

const today = new Date().toISOString().slice(0, 10);
const now = new Date().toISOString();

export const defaultTemplates: PlanTemplate[] = [
  { id: 'tpl-pickup', name: '接送', title: '接送孩子', tag: '接送', durationMinutes: 45, priority: 'normal', notes: '确认地点和交通时间。' },
  { id: 'tpl-meeting', name: '家长会', title: '参加家长会', tag: '学校', durationMinutes: 90, priority: 'high', notes: '提前准备老师反馈问题。' },
  { id: 'tpl-shopping', name: '采购', title: '家庭采购', tag: '采购', durationMinutes: 60, priority: 'normal', notes: '检查家里缺少的物品。' },
  { id: 'tpl-game', name: '运动比赛', title: '观看孩子比赛', tag: '活动', durationMinutes: 120, priority: 'high', notes: '带水、相机和加油物品。' },
  { id: 'tpl-cooking', name: '做饭', title: '准备晚饭', tag: '家务', durationMinutes: 60, priority: 'normal', notes: '确认是否需要提前买菜。' },
  { id: 'tpl-leave', name: '请假陪伴', title: '请假陪伴孩子活动', tag: '请假', durationMinutes: 120, priority: 'high', notes: '确认工作安排和请假流程。' }
];

export const initialState: AppState = {
  familyName: '张家计划容器',
  members: [
    { id: 'dad', name: '爸爸', role: '容器创建者', color: '#2563eb' },
    { id: 'mom', name: '妈妈', role: '普通成员', color: '#db2777' },
    { id: 'son', name: '儿子', role: '普通成员', color: '#16a34a' }
  ],
  templates: defaultTemplates,
  plans: [
    {
      id: 'plan-game',
      title: '请假看儿子篮球赛',
      date: today,
      startTime: '15:00',
      endTime: '17:00',
      ownerId: 'dad',
      relatedMemberIds: ['son', 'mom'],
      tag: '活动',
      priority: 'high',
      status: 'pending',
      notes: '确认请假流程，妈妈准备饮料和相机。',
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'plan-meeting',
      title: '项目会议',
      date: today,
      startTime: '15:30',
      endTime: '16:30',
      ownerId: 'dad',
      relatedMemberIds: [],
      tag: '工作',
      priority: 'normal',
      status: 'active',
      notes: '与篮球赛时间冲突，需调整。',
      createdAt: now,
      updatedAt: now
    }
  ]
};
```

- [ ] **Step 3: Wire seed data into shell**

Replace `src/App.tsx` with:

```tsx
import { initialState } from './data/seed';

export default function App() {
  return (
    <main className="app-shell">
      <h1>{initialState.familyName}</h1>
      <p>成员：{initialState.members.map((member) => member.name).join('、')}</p>
      <p>计划数：{initialState.plans.length}</p>
    </main>
  );
}
```

- [ ] **Step 4: Verify types**

Run: `npm run build`

Expected: build succeeds.

---

### Task 3: Add Conflict Detection with Tests

**Files:**
- Create: `src/lib/conflicts.ts`
- Create: `src/lib/conflicts.test.ts`

- [ ] **Step 1: Write failing conflict tests**

Create `src/lib/conflicts.test.ts`:

```ts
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
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/lib/conflicts.test.ts`

Expected: FAIL because `src/lib/conflicts.ts` does not exist.

- [ ] **Step 3: Implement conflict logic**

Create `src/lib/conflicts.ts`:

```ts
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
```

- [ ] **Step 4: Verify conflict tests pass**

Run: `npm test -- src/lib/conflicts.test.ts`

Expected: PASS.

---

### Task 4: Add Weekly Stats with Tests

**Files:**
- Create: `src/lib/dates.ts`
- Create: `src/lib/stats.ts`
- Create: `src/lib/stats.test.ts`

- [ ] **Step 1: Write failing stats tests**

Create `src/lib/stats.test.ts`:

```ts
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
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/lib/stats.test.ts`

Expected: FAIL because date and stats modules do not exist.

- [ ] **Step 3: Implement date helpers**

Create `src/lib/dates.ts`:

```ts
function toLocalDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getToday(): string {
  return formatDate(new Date());
}

export function getWeekRange(referenceDate: string): { start: string; end: string } {
  const date = toLocalDate(referenceDate);
  const day = date.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return { start: formatDate(monday), end: formatDate(sunday) };
}

export function isDateInRange(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

export function addMinutes(time: string, minutesToAdd: number): string {
  const [hours, minutes] = time.split(':').map(Number);
  const total = hours * 60 + minutes + minutesToAdd;
  const nextHours = Math.floor(total / 60) % 24;
  const nextMinutes = total % 60;
  return `${`${nextHours}`.padStart(2, '0')}:${`${nextMinutes}`.padStart(2, '0')}`;
}
```

- [ ] **Step 4: Implement stats**

Create `src/lib/stats.ts`:

```ts
import type { ConflictGroup } from './conflicts';
import type { Plan } from '../types';
import { getWeekRange, isDateInRange } from './dates';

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
```

- [ ] **Step 5: Verify stats tests pass**

Run: `npm test -- src/lib/stats.test.ts`

Expected: PASS.

---

### Task 5: Add Local Storage Adapter

**Files:**
- Create: `src/lib/storage.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement storage adapter**

Create `src/lib/storage.ts`:

```ts
import { initialState } from '../data/seed';
import type { AppState } from '../types';

const STORAGE_KEY = 'xz-app:v1';

export function loadAppState(): { state: AppState; error: string | null } {
  if (typeof window === 'undefined') return { state: initialState, error: null };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: initialState, error: null };
    return { state: JSON.parse(raw) as AppState, error: null };
  } catch {
    return { state: initialState, error: '本地数据读取失败，已恢复为示例数据。' };
  }
}

export function saveAppState(state: AppState): string | null {
  if (typeof window === 'undefined') return null;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return '本地数据保存失败，请检查浏览器存储权限。';
  }
}

export function resetAppState(): AppState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  return initialState;
}
```

- [ ] **Step 2: Wire storage into App shell**

Replace `src/App.tsx` with:

```tsx
import { useEffect, useMemo, useState } from 'react';
import { initialState } from './data/seed';
import { loadAppState, saveAppState } from './lib/storage';
import type { AppState } from './types';

export default function App() {
  const loaded = useMemo(() => loadAppState(), []);
  const [state, setState] = useState<AppState>(loaded.state);
  const [storageMessage, setStorageMessage] = useState<string | null>(loaded.error);

  useEffect(() => {
    if (state === initialState) return;
    setStorageMessage(saveAppState(state));
  }, [state]);

  return (
    <main className="app-shell">
      <h1>{state.familyName}</h1>
      {storageMessage ? <p>{storageMessage}</p> : null}
      <p>成员：{state.members.map((member) => member.name).join('、')}</p>
      <p>计划数：{state.plans.length}</p>
      <button type="button" onClick={() => setState({ ...state })}>测试保存</button>
    </main>
  );
}
```

- [ ] **Step 3: Verify build**

Run: `npm run build`

Expected: build succeeds.

---

### Task 6: Implement Focused UI Components

**Files:**
- Create: `src/components/MemberPanel.tsx`
- Create: `src/components/Metrics.tsx`
- Create: `src/components/TemplateBar.tsx`
- Create: `src/components/Timeline.tsx`
- Create: `src/components/AttentionPanel.tsx`

- [ ] **Step 1: Create member panel**

Create `src/components/MemberPanel.tsx`:

```tsx
import type { FamilyMember } from '../types';

interface MemberPanelProps {
  familyName: string;
  members: FamilyMember[];
  selectedMemberId: string;
  onSelectMember: (memberId: string) => void;
  onAddMember: () => void;
  onEditMember: (member: FamilyMember) => void;
  onDeleteMember: (memberId: string) => void;
  deleteMessage: string | null;
}

export function MemberPanel({
  familyName,
  members,
  selectedMemberId,
  onSelectMember,
  onAddMember,
  onEditMember,
  onDeleteMember,
  deleteMessage
}: MemberPanelProps) {
  return (
    <aside className="member-panel">
      <div>
        <p className="eyebrow">家庭容器</p>
        <h1>{familyName}</h1>
      </div>
      <button className="secondary-button" type="button" onClick={onAddMember}>添加成员</button>
      <div className="member-list">
        {members.map((member) => (
          <div className={`member-row ${member.id === selectedMemberId ? 'is-selected' : ''}`} key={member.id}>
            <button type="button" onClick={() => onSelectMember(member.id)}>
              <span className="member-dot" style={{ background: member.color }} />
              <span>
                <strong>{member.name}</strong>
                <small>{member.role}</small>
              </span>
            </button>
            <div className="row-actions">
              <button type="button" onClick={() => onEditMember(member)}>编辑</button>
              <button type="button" onClick={() => onDeleteMember(member.id)}>删除</button>
            </div>
          </div>
        ))}
      </div>
      {deleteMessage ? <p className="inline-error">{deleteMessage}</p> : null}
    </aside>
  );
}
```

- [ ] **Step 2: Create metrics component**

Create `src/components/Metrics.tsx`:

```tsx
import type { WeeklyStats } from '../lib/stats';

interface MetricsProps {
  stats: WeeklyStats;
}

export function Metrics({ stats }: MetricsProps) {
  const items = [
    { label: '本周计划', value: stats.weeklyPlanCount },
    { label: '完成率', value: `${stats.completionRate}%` },
    { label: '冲突数', value: stats.conflictCount },
    { label: '待确认', value: stats.pendingCount }
  ];

  return (
    <section className="metrics-grid">
      {items.map((item) => (
        <div className="metric-card" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </section>
  );
}
```

- [ ] **Step 3: Create template bar**

Create `src/components/TemplateBar.tsx`:

```tsx
import type { PlanTemplate } from '../types';

interface TemplateBarProps {
  templates: PlanTemplate[];
  onUseTemplate: (template: PlanTemplate) => void;
  onCreateBlank: () => void;
}

export function TemplateBar({ templates, onUseTemplate, onCreateBlank }: TemplateBarProps) {
  return (
    <section className="template-bar">
      <button className="primary-button" type="button" onClick={onCreateBlank}>新建计划</button>
      {templates.map((template) => (
        <button type="button" key={template.id} onClick={() => onUseTemplate(template)}>
          {template.name}
        </button>
      ))}
    </section>
  );
}
```

- [ ] **Step 4: Create timeline**

Create `src/components/Timeline.tsx`:

```tsx
import type { FamilyMember, Plan, PlanStatus } from '../types';

const statusText: Record<PlanStatus, string> = {
  draft: '草稿',
  pending: '待确认',
  active: '生效',
  in_progress: '进行中',
  done: '完成',
  cancelled: '取消'
};

interface TimelineProps {
  plans: Plan[];
  members: FamilyMember[];
  conflictingPlanIds: Set<string>;
  onEditPlan: (plan: Plan) => void;
  onAdvanceStatus: (plan: Plan) => void;
  onCancelPlan: (plan: Plan) => void;
}

export function Timeline({ plans, members, conflictingPlanIds, onEditPlan, onAdvanceStatus, onCancelPlan }: TimelineProps) {
  const memberMap = new Map(members.map((member) => [member.id, member]));
  const sortedPlans = [...plans].sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));

  if (sortedPlans.length === 0) {
    return <section className="empty-state">当前筛选下没有计划。</section>;
  }

  return (
    <section className="timeline">
      {sortedPlans.map((plan) => {
        const owner = memberMap.get(plan.ownerId);
        const hasConflict = conflictingPlanIds.has(plan.id);
        return (
          <article className={`plan-card ${hasConflict ? 'has-conflict' : ''}`} key={plan.id}>
            <div className="plan-time">
              <strong>{plan.date}</strong>
              <span>{plan.startTime}-{plan.endTime}</span>
            </div>
            <div className="plan-body">
              <div className="plan-title-row">
                <h3>{plan.title}</h3>
                {hasConflict ? <span className="badge conflict">冲突</span> : null}
                <span className={`badge status-${plan.status}`}>{statusText[plan.status]}</span>
              </div>
              <p>{owner?.name ?? '未知成员'} · {plan.tag} · {plan.priority === 'high' ? '高优先级' : plan.priority === 'low' ? '低优先级' : '普通优先级'}</p>
              {plan.notes ? <p className="muted">{plan.notes}</p> : null}
            </div>
            <div className="plan-actions">
              <button type="button" onClick={() => onEditPlan(plan)}>编辑</button>
              {plan.status !== 'done' && plan.status !== 'cancelled' ? (
                <button type="button" onClick={() => onAdvanceStatus(plan)}>推进</button>
              ) : null}
              {plan.status !== 'cancelled' ? <button type="button" onClick={() => onCancelPlan(plan)}>取消</button> : null}
            </div>
          </article>
        );
      })}
    </section>
  );
}
```

- [ ] **Step 5: Create attention panel**

Create `src/components/AttentionPanel.tsx`:

```tsx
import type { ConflictGroup } from '../lib/conflicts';
import type { FamilyMember, Plan } from '../types';

interface AttentionPanelProps {
  selectedMember: FamilyMember | undefined;
  relatedPlans: Plan[];
  conflictGroups: ConflictGroup[];
  plans: Plan[];
  members: FamilyMember[];
  onEditPlan: (plan: Plan) => void;
}

export function AttentionPanel({ selectedMember, relatedPlans, conflictGroups, plans, members, onEditPlan }: AttentionPanelProps) {
  const planMap = new Map(plans.map((plan) => [plan.id, plan]));
  const memberMap = new Map(members.map((member) => [member.id, member]));
  const pending = relatedPlans.filter((plan) => plan.status === 'pending' || plan.status === 'in_progress');

  return (
    <aside className="attention-panel">
      <section>
        <p className="eyebrow">与我相关</p>
        <h2>{selectedMember?.name ?? '未选择成员'}</h2>
        {relatedPlans.slice(0, 5).map((plan) => (
          <button className="attention-item" type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
            <strong>{plan.title}</strong>
            <span>{plan.date} {plan.startTime}</span>
          </button>
        ))}
        {relatedPlans.length === 0 ? <p className="muted">暂无相关计划。</p> : null}
      </section>

      <section>
        <h2>冲突提醒</h2>
        {conflictGroups.map((group) => (
          <div className="attention-box conflict-box" key={group.id}>
            <strong>{memberMap.get(group.ownerId)?.name ?? '成员'} · {group.date}</strong>
            {group.planIds.map((planId) => {
              const plan = planMap.get(planId);
              return plan ? (
                <button type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
                  {plan.startTime}-{plan.endTime} {plan.title}
                </button>
              ) : null;
            })}
          </div>
        ))}
        {conflictGroups.length === 0 ? <p className="muted">没有时间冲突。</p> : null}
      </section>

      <section>
        <h2>待处理</h2>
        {pending.map((plan) => (
          <button className="attention-item" type="button" key={plan.id} onClick={() => onEditPlan(plan)}>
            <strong>{plan.title}</strong>
            <span>{plan.status === 'pending' ? '等待确认' : '正在进行'}</span>
          </button>
        ))}
        {pending.length === 0 ? <p className="muted">暂无待处理事项。</p> : null}
      </section>
    </aside>
  );
}
```

- [ ] **Step 6: Verify component types**

Run: `npm run build`

Expected: build may fail because components are not yet used only if imports are wrong. Fix import paths until build succeeds.

---

### Task 7: Implement Plan Form

**Files:**
- Create: `src/components/PlanForm.tsx`

- [ ] **Step 1: Create plan form component**

Create `src/components/PlanForm.tsx`:

```tsx
import { useState } from 'react';
import type { FamilyMember, Plan, PlanPriority, PlanStatus } from '../types';

type PlanDraft = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;

interface PlanFormProps {
  draft: PlanDraft;
  members: FamilyMember[];
  editingPlanId: string | null;
  onChange: (draft: PlanDraft) => void;
  onSave: () => void;
  onClose: () => void;
}

const priorities: Array<{ value: PlanPriority; label: string }> = [
  { value: 'low', label: '低' },
  { value: 'normal', label: '普通' },
  { value: 'high', label: '高' }
];

const statuses: Array<{ value: PlanStatus; label: string }> = [
  { value: 'draft', label: '草稿' },
  { value: 'pending', label: '待确认' },
  { value: 'active', label: '生效' },
  { value: 'in_progress', label: '进行中' },
  { value: 'done', label: '完成' },
  { value: 'cancelled', label: '取消' }
];

export function PlanForm({ draft, members, editingPlanId, onChange, onSave, onClose }: PlanFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const errors = validateDraft(draft);

  function update<K extends keyof PlanDraft>(key: K, value: PlanDraft[K]) {
    onChange({ ...draft, [key]: value });
  }

  function toggleRelated(memberId: string) {
    const next = draft.relatedMemberIds.includes(memberId)
      ? draft.relatedMemberIds.filter((id) => id !== memberId)
      : [...draft.relatedMemberIds, memberId];
    update('relatedMemberIds', next);
  }

  function submit() {
    setSubmitted(true);
    if (errors.length > 0) return;
    onSave();
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="plan-form" role="dialog" aria-modal="true" aria-label="计划表单">
        <div className="form-header">
          <h2>{editingPlanId ? '编辑计划' : '新建计划'}</h2>
          <button type="button" onClick={onClose}>关闭</button>
        </div>

        {submitted && errors.length > 0 ? (
          <ul className="form-errors">
            {errors.map((error) => <li key={error}>{error}</li>)}
          </ul>
        ) : null}

        <label>
          标题
          <input value={draft.title} onChange={(event) => update('title', event.target.value)} />
        </label>

        <div className="form-grid">
          <label>
            日期
            <input type="date" value={draft.date} onChange={(event) => update('date', event.target.value)} />
          </label>
          <label>
            开始
            <input type="time" value={draft.startTime} onChange={(event) => update('startTime', event.target.value)} />
          </label>
          <label>
            结束
            <input type="time" value={draft.endTime} onChange={(event) => update('endTime', event.target.value)} />
          </label>
        </div>

        <div className="form-grid">
          <label>
            负责人
            <select value={draft.ownerId} onChange={(event) => update('ownerId', event.target.value)}>
              {members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}
            </select>
          </label>
          <label>
            标签
            <input value={draft.tag} onChange={(event) => update('tag', event.target.value)} />
          </label>
          <label>
            优先级
            <select value={draft.priority} onChange={(event) => update('priority', event.target.value as PlanPriority)}>
              {priorities.map((priority) => <option value={priority.value} key={priority.value}>{priority.label}</option>)}
            </select>
          </label>
        </div>

        <label>
          状态
          <select value={draft.status} onChange={(event) => update('status', event.target.value as PlanStatus)}>
            {statuses.map((status) => <option value={status.value} key={status.value}>{status.label}</option>)}
          </select>
        </label>

        <fieldset>
          <legend>相关成员</legend>
          <div className="check-grid">
            {members.map((member) => (
              <label key={member.id}>
                <input
                  type="checkbox"
                  checked={draft.relatedMemberIds.includes(member.id)}
                  onChange={() => toggleRelated(member.id)}
                />
                {member.name}
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          备注
          <textarea value={draft.notes} onChange={(event) => update('notes', event.target.value)} rows={3} />
        </label>

        <div className="form-actions">
          <button type="button" onClick={onClose}>取消</button>
          <button className="primary-button" type="button" onClick={submit}>保存</button>
        </div>
      </section>
    </div>
  );
}

function validateDraft(draft: PlanDraft): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push('标题不能为空。');
  if (!draft.date) errors.push('日期不能为空。');
  if (!draft.ownerId) errors.push('负责人不能为空。');
  if (!draft.startTime || !draft.endTime) errors.push('起止时间不能为空。');
  if (draft.startTime && draft.endTime && draft.endTime <= draft.startTime) errors.push('结束时间必须晚于开始时间。');
  return errors;
}
```

- [ ] **Step 2: Verify form types**

Run: `npm run build`

Expected: build succeeds.

---

### Task 8: Compose the Workspace in App

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace App with full stateful workspace**

Replace `src/App.tsx` with:

```tsx
import { useEffect, useMemo, useState } from 'react';
import { AttentionPanel } from './components/AttentionPanel';
import { MemberPanel } from './components/MemberPanel';
import { Metrics } from './components/Metrics';
import { PlanForm } from './components/PlanForm';
import { TemplateBar } from './components/TemplateBar';
import { Timeline } from './components/Timeline';
import { initialState } from './data/seed';
import { findConflictGroups, getConflictingPlanIds } from './lib/conflicts';
import { addMinutes, getToday, getWeekRange, isDateInRange } from './lib/dates';
import { calculateWeeklyStats } from './lib/stats';
import { loadAppState, resetAppState, saveAppState } from './lib/storage';
import type { AppState, FamilyMember, Plan, PlanStatus, PlanTemplate } from './types';

type PlanDraft = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;

const nextStatus: Partial<Record<PlanStatus, PlanStatus>> = {
  draft: 'pending',
  pending: 'active',
  active: 'in_progress',
  in_progress: 'done'
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function blankDraft(memberId: string): PlanDraft {
  const today = getToday();
  return {
    title: '',
    date: today,
    startTime: '09:00',
    endTime: '10:00',
    ownerId: memberId,
    relatedMemberIds: [],
    tag: '家庭',
    priority: 'normal',
    status: 'draft',
    notes: ''
  };
}

function draftFromTemplate(template: PlanTemplate, memberId: string): PlanDraft {
  const startTime = '09:00';
  return {
    ...blankDraft(memberId),
    title: template.title,
    tag: template.tag,
    priority: template.priority,
    notes: template.notes,
    startTime,
    endTime: addMinutes(startTime, template.durationMinutes),
    status: 'pending'
  };
}

export default function App() {
  const loaded = useMemo(() => loadAppState(), []);
  const [state, setState] = useState<AppState>(loaded.state);
  const [selectedMemberId, setSelectedMemberId] = useState(loaded.state.members[0]?.id ?? '');
  const [dateFilter, setDateFilter] = useState<'today' | 'week'>('today');
  const [storageMessage, setStorageMessage] = useState<string | null>(loaded.error);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  useEffect(() => {
    if (state === initialState) return;
    setStorageMessage(saveAppState(state));
  }, [state]);

  const conflictGroups = useMemo(() => findConflictGroups(state.plans), [state.plans]);
  const conflictingPlanIds = useMemo(() => getConflictingPlanIds(conflictGroups), [conflictGroups]);
  const today = getToday();
  const stats = useMemo(() => calculateWeeklyStats(state.plans, conflictGroups, today), [state.plans, conflictGroups, today]);
  const selectedMember = state.members.find((member) => member.id === selectedMemberId);

  const visiblePlans = useMemo(() => {
    if (dateFilter === 'today') return state.plans.filter((plan) => plan.date === today);
    const range = getWeekRange(today);
    return state.plans.filter((plan) => isDateInRange(plan.date, range.start, range.end));
  }, [dateFilter, state.plans, today]);

  const relatedPlans = useMemo(() => {
    return state.plans.filter((plan) => plan.ownerId === selectedMemberId || plan.relatedMemberIds.includes(selectedMemberId));
  }, [selectedMemberId, state.plans]);

  function savePlan() {
    if (!draft) return;
    const timestamp = new Date().toISOString();

    setState((current) => {
      if (editingPlanId) {
        return {
          ...current,
          plans: current.plans.map((plan) =>
            plan.id === editingPlanId ? { ...plan, ...draft, updatedAt: timestamp } : plan
          )
        };
      }

      return {
        ...current,
        plans: [
          ...current.plans,
          {
            ...draft,
            id: createId('plan'),
            createdAt: timestamp,
            updatedAt: timestamp
          }
        ]
      };
    });

    setDraft(null);
    setEditingPlanId(null);
  }

  function editPlan(plan: Plan) {
    const { id, createdAt, updatedAt, ...nextDraft } = plan;
    void id;
    void createdAt;
    void updatedAt;
    setDraft(nextDraft);
    setEditingPlanId(plan.id);
  }

  function advanceStatus(plan: Plan) {
    const status = nextStatus[plan.status];
    if (!status) return;
    updatePlan(plan.id, { status });
  }

  function updatePlan(planId: string, patch: Partial<Plan>) {
    setState((current) => ({
      ...current,
      plans: current.plans.map((plan) =>
        plan.id === planId ? { ...plan, ...patch, updatedAt: new Date().toISOString() } : plan
      )
    }));
  }

  function addMember() {
    const name = window.prompt('成员名称');
    if (!name?.trim()) return;
    const role = window.prompt('成员角色', '普通成员') || '普通成员';
    const colors = ['#2563eb', '#db2777', '#16a34a', '#d97706', '#7c3aed'];
    const member: FamilyMember = {
      id: createId('member'),
      name: name.trim(),
      role,
      color: colors[state.members.length % colors.length]
    };
    setState((current) => ({ ...current, members: [...current.members, member] }));
    setSelectedMemberId(member.id);
  }

  function editMember(member: FamilyMember) {
    const name = window.prompt('成员名称', member.name);
    if (!name?.trim()) return;
    const role = window.prompt('成员角色', member.role) || member.role;
    setState((current) => ({
      ...current,
      members: current.members.map((item) => item.id === member.id ? { ...item, name: name.trim(), role } : item)
    }));
  }

  function deleteMember(memberId: string) {
    const isReferenced = state.plans.some((plan) => plan.ownerId === memberId || plan.relatedMemberIds.includes(memberId));
    if (isReferenced) {
      setDeleteMessage('该成员仍被计划引用，请先调整相关计划。');
      return;
    }
    setDeleteMessage(null);
    setState((current) => ({ ...current, members: current.members.filter((member) => member.id !== memberId) }));
    if (selectedMemberId === memberId) setSelectedMemberId(state.members.find((member) => member.id !== memberId)?.id ?? '');
  }

  function resetData() {
    const nextState = resetAppState();
    setState(nextState);
    setSelectedMemberId(nextState.members[0]?.id ?? '');
    setStorageMessage('已恢复示例数据。');
  }

  return (
    <main className="workspace">
      <MemberPanel
        familyName={state.familyName}
        members={state.members}
        selectedMemberId={selectedMemberId}
        onSelectMember={setSelectedMemberId}
        onAddMember={addMember}
        onEditMember={editMember}
        onDeleteMember={deleteMember}
        deleteMessage={deleteMessage}
      />

      <section className="main-panel">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">家庭计划工作台</p>
            <h2>把输入、汇总、分发和反馈放在一个视图里</h2>
          </div>
          <button type="button" onClick={resetData}>重置示例</button>
        </header>

        {storageMessage ? <p className="notice">{storageMessage}</p> : null}

        <Metrics stats={stats} />

        <div className="toolbar">
          <TemplateBar
            templates={state.templates}
            onCreateBlank={() => {
              setDraft(blankDraft(selectedMemberId));
              setEditingPlanId(null);
            }}
            onUseTemplate={(template) => {
              setDraft(draftFromTemplate(template, selectedMemberId));
              setEditingPlanId(null);
            }}
          />
          <div className="segmented">
            <button className={dateFilter === 'today' ? 'is-active' : ''} type="button" onClick={() => setDateFilter('today')}>今天</button>
            <button className={dateFilter === 'week' ? 'is-active' : ''} type="button" onClick={() => setDateFilter('week')}>本周</button>
          </div>
        </div>

        <Timeline
          plans={visiblePlans}
          members={state.members}
          conflictingPlanIds={conflictingPlanIds}
          onEditPlan={editPlan}
          onAdvanceStatus={advanceStatus}
          onCancelPlan={(plan) => updatePlan(plan.id, { status: 'cancelled' })}
        />
      </section>

      <AttentionPanel
        selectedMember={selectedMember}
        relatedPlans={relatedPlans}
        conflictGroups={conflictGroups}
        plans={state.plans}
        members={state.members}
        onEditPlan={editPlan}
      />

      {draft ? (
        <PlanForm
          draft={draft}
          members={state.members}
          editingPlanId={editingPlanId}
          onChange={setDraft}
          onSave={savePlan}
          onClose={() => {
            setDraft(null);
            setEditingPlanId(null);
          }}
        />
      ) : null}
    </main>
  );
}
```

- [ ] **Step 2: Verify app composition**

Run: `npm run build`

Expected: build succeeds.

---

### Task 9: Add Responsive Styling

**Files:**
- Modify: `src/styles.css`

- [ ] **Step 1: Replace CSS with workspace styles**

Replace `src/styles.css` with:

```css
:root {
  color: #1f2933;
  background: #f4f7f6;
  font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  line-height: 1.5;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
}

button,
input,
select,
textarea {
  font: inherit;
}

button {
  border: 1px solid #d5ddd9;
  border-radius: 8px;
  background: #ffffff;
  color: #20302a;
  cursor: pointer;
  min-height: 36px;
  padding: 7px 11px;
}

button:hover {
  border-color: #8fb3a5;
}

h1,
h2,
h3,
p {
  margin-top: 0;
}

.workspace {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 340px;
  gap: 16px;
  min-height: 100vh;
  padding: 16px;
}

.member-panel,
.main-panel,
.attention-panel {
  min-width: 0;
}

.member-panel,
.attention-panel {
  background: #ffffff;
  border-right: 1px solid #dfe8e3;
  padding: 18px;
}

.main-panel {
  padding: 8px 0;
}

.workspace-header {
  align-items: flex-start;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 16px;
}

.workspace-header h2,
.member-panel h1 {
  font-size: 24px;
  line-height: 1.2;
  margin-bottom: 0;
}

.eyebrow {
  color: #60736b;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  margin-bottom: 6px;
}

.member-list,
.timeline,
.attention-panel {
  display: grid;
  gap: 12px;
}

.member-row {
  border: 1px solid #e2e8e4;
  border-radius: 8px;
  padding: 8px;
}

.member-row.is-selected {
  border-color: #2f7d66;
  box-shadow: 0 0 0 2px rgba(47, 125, 102, 0.12);
}

.member-row > button {
  align-items: center;
  border: 0;
  display: flex;
  gap: 10px;
  justify-content: flex-start;
  padding: 4px;
  width: 100%;
}

.member-row small,
.muted,
.plan-card p,
.attention-item span {
  color: #60736b;
}

.member-dot {
  border-radius: 999px;
  display: inline-block;
  height: 12px;
  width: 12px;
}

.row-actions,
.form-actions,
.toolbar,
.template-bar,
.segmented,
.plan-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.secondary-button,
.primary-button {
  width: 100%;
}

.primary-button {
  background: #2f7d66;
  border-color: #2f7d66;
  color: #ffffff;
}

.metrics-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 16px;
}

.metric-card {
  background: #ffffff;
  border: 1px solid #dfe8e3;
  border-radius: 8px;
  padding: 14px;
}

.metric-card span {
  color: #60736b;
  display: block;
  font-size: 13px;
}

.metric-card strong {
  display: block;
  font-size: 28px;
  line-height: 1.1;
  margin-top: 8px;
}

.toolbar {
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.template-bar {
  flex: 1;
}

.segmented {
  background: #e8efeb;
  border-radius: 8px;
  padding: 4px;
}

.segmented button {
  border: 0;
  min-width: 64px;
}

.segmented .is-active {
  background: #ffffff;
  color: #2f7d66;
  font-weight: 700;
}

.plan-card,
.empty-state,
.attention-box,
.attention-item,
.notice {
  background: #ffffff;
  border: 1px solid #dfe8e3;
  border-radius: 8px;
}

.plan-card {
  display: grid;
  gap: 14px;
  grid-template-columns: 150px minmax(0, 1fr) auto;
  padding: 14px;
}

.plan-card.has-conflict {
  border-color: #dc2626;
}

.plan-time span,
.plan-time strong {
  display: block;
}

.plan-title-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.plan-title-row h3 {
  font-size: 18px;
  margin-bottom: 0;
}

.badge {
  border-radius: 999px;
  display: inline-flex;
  font-size: 12px;
  line-height: 1;
  padding: 5px 8px;
  white-space: nowrap;
}

.conflict {
  background: #fee2e2;
  color: #b91c1c;
}

.status-done {
  background: #dcfce7;
  color: #166534;
}

.status-cancelled {
  background: #e5e7eb;
  color: #4b5563;
}

.status-pending,
.status-draft {
  background: #fef3c7;
  color: #92400e;
}

.status-active,
.status-in_progress {
  background: #dbeafe;
  color: #1d4ed8;
}

.empty-state,
.notice {
  padding: 14px;
}

.attention-panel section {
  display: grid;
  gap: 8px;
}

.attention-panel h2 {
  font-size: 18px;
  margin-bottom: 0;
}

.attention-item,
.conflict-box button {
  display: grid;
  justify-items: start;
  text-align: left;
  width: 100%;
}

.attention-box {
  display: grid;
  gap: 8px;
  padding: 12px;
}

.inline-error,
.form-errors {
  color: #b91c1c;
}

.modal-backdrop {
  align-items: center;
  background: rgba(20, 31, 27, 0.36);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 16px;
  position: fixed;
}

.plan-form {
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 24px 70px rgba(18, 38, 32, 0.28);
  display: grid;
  gap: 14px;
  max-height: calc(100vh - 32px);
  max-width: 760px;
  overflow: auto;
  padding: 18px;
  width: 100%;
}

.form-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.plan-form label,
.plan-form fieldset {
  display: grid;
  gap: 6px;
}

.plan-form input,
.plan-form select,
.plan-form textarea {
  border: 1px solid #cad7d1;
  border-radius: 8px;
  padding: 9px 10px;
  width: 100%;
}

.form-grid,
.check-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.check-grid label {
  align-items: center;
  display: flex;
  gap: 8px;
}

.check-grid input {
  width: auto;
}

@media (max-width: 1100px) {
  .workspace {
    grid-template-columns: 240px minmax(0, 1fr);
  }

  .attention-panel {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .workspace {
    display: block;
    padding: 12px;
  }

  .member-panel,
  .attention-panel,
  .main-panel {
    margin-bottom: 12px;
  }

  .metrics-grid,
  .form-grid,
  .plan-card {
    grid-template-columns: 1fr;
  }

  .workspace-header {
    display: grid;
  }
}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`

Expected: build succeeds.

---

### Task 10: Final Verification and Local Run

**Files:**
- No source changes expected unless verification finds defects.

- [ ] **Step 1: Run all unit tests**

Run: `npm test`

Expected: all Vitest tests pass.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: TypeScript and Vite build pass.

- [ ] **Step 3: Start dev server**

Run: `npm run dev -- --port 5173`

Expected: Vite serves the app. If port 5173 is occupied, use `npm run dev -- --port 5174`.

- [ ] **Step 4: Manual browser verification**

Open the local URL and verify:

- The first screen is the family planning workspace.
- Seed plans show a conflict for 爸爸 today.
- Creating a new blank plan persists after refresh.
- Creating from `运动比赛` pre-fills title, tag, priority, and notes.
- Editing a plan updates the timeline.
- Selecting 妈妈 or 儿子 changes the "与我相关" panel.
- Advancing a plan updates status and weekly metrics.
- Cancelling one conflicting plan removes or reduces conflict highlighting.
- Mobile width around 390px does not overlap text or controls.

- [ ] **Step 5: Status check**

Run: `git status --short || true`

Expected: current workspace may print `fatal: not a git repository`; mention this in the final response.

---

## Self-Review

Spec coverage:

- Family members: Task 2, Task 6, Task 8.
- Manual plan creation and editing: Task 7, Task 8.
- Fixed templates: Task 2, Task 6, Task 8.
- Timeline merge: Task 6, Task 8, Task 9.
- Conflict highlighting: Task 3, Task 6, Task 8.
- Role view: Task 6, Task 8.
- Closed-loop status: Task 6, Task 8.
- Weekly metrics: Task 4, Task 6, Task 8.
- Local persistence: Task 5, Task 8.
- Responsive workspace UI: Task 9, Task 10.

Placeholder scan:

- The plan does not use placeholder implementation steps. Each code-producing step includes concrete file contents.

Type consistency:

- Plan status values match `PlanStatus`.
- Priority values match `PlanPriority`.
- Conflict group shape is shared between `conflicts.ts`, `stats.ts`, and `AttentionPanel.tsx`.
- `PlanDraft` is consistently defined as `Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>`.

