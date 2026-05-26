# XZ-APP Web MVP Design

Date: 2026-05-26
Source requirement: `data/需求方案.md`

## Context

The source requirement describes XZ-APP as a plan container for small teams, with family, work, and creative-team scenarios. The MVP scope in the source document narrows the first release to a family scenario with manual input, fixed templates, basic timeline merge, conflict highlighting, and per-person role views.

This design turns that requirement into a usable browser-based MVP. The first version is a local-first Web app rather than a WeChat Mini Program, because the current project has no existing codebase and the highest-value risk is validating the family planning workflow. The implementation should keep data access isolated so a later migration to IndexedDB, a backend API, or a Mini Program data layer remains practical.

## Goals

- Provide a usable family plan container that can be tried immediately in the browser.
- Support member, plan, template, timeline, role view, conflict, and status-loop workflows.
- Persist data locally so users can refresh and continue testing.
- Keep the app architecture small, readable, and easy to migrate later.
- Build the first screen as the actual workspace, not a landing page.

## Non-Goals

- No account login, cloud sync, multi-device collaboration, or real permission enforcement.
- No natural language parsing, voice input, WeChat, DingTalk, email, PDF, or `.ics` export in this MVP.
- No automated conflict resolution. The MVP only detects and highlights conflicts.
- No real push notifications. In-app pending/reminder panels stand in for notification flows.
- No backend service unless a later phase explicitly adds one.

## Users and Scope

The MVP supports a single family container stored in the browser. A family has members such as father, mother, child, or custom roles. Any member can be selected as the current role to inspect "related to me" plans.

The app does not implement authentication. Visibility is simulated through filtering:

- A member sees plans where they are the owner.
- A member sees plans where they are listed as related.
- The all-family view shows every plan in the local container.

## Core Workflows

### 1. Family Setup

Users can add, edit, and remove family members. Default seed data should include common family roles so the app is useful immediately:

- 爸爸
- 妈妈
- 儿子

Each member has:

- `id`
- `name`
- `role`
- `color`

Removing a member should be blocked or clearly warned when active plans reference that member. The simplest MVP behavior is to prevent deletion until references are removed.

### 2. Plan Creation and Editing

Users can create a plan manually or start from a fixed template. Plan fields:

- `id`
- `title`
- `date`
- `startTime`
- `endTime`
- `ownerId`
- `relatedMemberIds`
- `tag`
- `priority`: `low`, `normal`, `high`
- `status`: `draft`, `pending`, `active`, `in_progress`, `done`, `cancelled`
- `notes`
- `createdAt`
- `updatedAt`

Validation rules:

- Title is required.
- Date is required.
- Owner is required.
- Start and end times are required.
- End time must be later than start time.

### 3. Fixed Templates

Templates prefill plan creation. Initial templates:

- 接送
- 家长会
- 采购
- 运动比赛
- 做饭
- 请假陪伴

Each template provides title, tag, default duration, priority, and optional notes. Users can still edit every prefilled field before saving.

### 4. Timeline Merge

The main workspace shows a date-focused timeline containing all plans for the selected date range. The first version should support:

- Today and this-week filtering.
- Sorting by date and start time.
- Plan cards with owner, related members, time, tag, priority, status, and conflict badge.
- Empty state with a direct add-plan action.

### 5. Conflict Highlighting

The conflict engine detects overlapping plans for the same owner on the same date.

Two plans conflict when:

- They have the same `ownerId`.
- They have the same `date`.
- Both are not `cancelled`.
- Their time ranges overlap.

Conflict output:

- Plan cards show a conflict badge.
- A right-side attention panel lists conflict groups.
- The user can edit either plan from the conflict panel.

The MVP does not include resource conflict detection, but the model should avoid choices that would make resources hard to add later.

### 6. Role View

Users can select a member and see a "与我相关" panel. It includes:

- Plans owned by that member.
- Plans where that member appears in `relatedMemberIds`.
- Pending or in-progress items that need that member's attention.

This is a product-level simulation of role-based distribution, not a security feature.

### 7. Closed-Loop Status

Plans move through the status lifecycle:

`draft -> pending -> active -> in_progress -> done`

Plans can also be moved to `cancelled`.

The UI should provide one primary next-status action per plan, for example:

- Draft: submit for confirmation.
- Pending: confirm.
- Active: start.
- In progress: complete.

Status changes update `updatedAt` and refresh the statistics. The app should surface pending plans and in-progress plans as attention items.

### 8. Statistics

The workspace shows compact metrics:

- Plans this week.
- Completion rate this week.
- Conflict count.
- Pending count.

Completion rate is:

`done plans this week / non-cancelled plans this week`

When the denominator is zero, show 0% and avoid divide-by-zero behavior.

## Interface Design

The first screen is the workspace.

Desktop layout:

- Left rail: family container name, member selector, member management.
- Main area: header metrics, quick templates, add-plan button, timeline.
- Right panel: "与我相关", conflicts, pending items.

Mobile layout:

- Top container/member selector.
- Metrics in a compact grid.
- Add/template controls.
- Timeline first.
- Attention panels below timeline.

Visual tone:

- Quiet, practical, family-friendly operational tool.
- Avoid decorative landing-page composition.
- Use restrained colors with member color accents.
- Cards are for individual plans and repeated items only.
- Buttons and controls should have stable dimensions so labels and state badges do not shift layout.

## Technical Design

Recommended stack:

- Vite
- React
- TypeScript
- CSS modules or plain CSS organized by component/app sections

Data storage:

- Use `localStorage` through a small storage adapter.
- Store all app state under one namespaced key, for example `xz-app:v1`.
- Seed initial data when no local data exists.

Suggested modules:

- `src/types.ts`: domain types.
- `src/data/seed.ts`: default members, templates, and sample plans.
- `src/lib/storage.ts`: load/save/reset state.
- `src/lib/conflicts.ts`: pure conflict detection functions.
- `src/lib/stats.ts`: pure metric functions.
- `src/components/*`: focused UI components.
- `src/App.tsx`: composition and top-level state.

State can be managed with React state and effects. A global state library is unnecessary for this MVP.

## Error Handling

- Invalid plan forms show inline validation messages.
- Storage load errors fall back to seed data and show a non-blocking reset notice.
- Storage save errors show a visible warning because persistence is core to the MVP.
- Delete-member conflicts prevent deletion with a clear message.

## Testing and Verification

At minimum:

- Unit test conflict detection.
- Unit test weekly statistics.
- Build verification with the project build command.
- Manual browser verification for desktop and mobile widths:
  - Create a plan.
  - Create a conflicting plan for the same owner.
  - Confirm conflict badge and conflict panel.
  - Switch member role view.
  - Advance a plan status to done.
  - Refresh and confirm data persists.

If the selected tooling is Vite + React + TypeScript, use Vitest for pure utility tests.

## Acceptance Criteria

- The app starts locally and opens directly to the family planning workspace.
- Users can add, edit, and view family members.
- Users can create plans manually and from templates.
- Plans persist across page refreshes.
- Timeline merges plans by date and time.
- Same-owner overlapping plans are highlighted as conflicts.
- Selecting a member filters a "与我相关" view.
- Plan status can progress through the closed-loop lifecycle.
- Weekly metrics update after plan changes.
- The implementation keeps storage, conflict detection, and statistics separate from UI components.
