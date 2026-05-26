# XZ_APP Calendar Workspace Design

Date: 2026-05-26

## Context

XZ_APP is already a Git-managed local-first family planning app with:

- Member management.
- Manual and AI-assisted plan creation.
- Conflict detection.
- Local persistence.
- A backend-proxied AI and speech intake pipeline.

The current workspace is functional, but the interaction model still reads like a stack of panels. The next iteration turns the main workspace into a timetable-style schedule board with stronger motion, a clearer calendar mental model, and reminder support.

The project remote is already configured, so this iteration will be committed and pushed after verification.

## Goals

- Replace the current main workspace with a timetable-first calendar interface.
- Support `day`, `week`, and `month` views for schedule browsing.
- Add a dynamic summary surface, including a waterfall-style activity feed.
- Add reminder configuration to plans.
- Keep AI intake, manual creation, member filtering, and conflict detection intact.
- Improve visual polish without sacrificing clarity or mobile usability.
- Push the verified result to the configured Git remote.

## Non-Goals

- No backend persistence of reminders or plans in this phase.
- No real push-notification service integration.
- No calendar sync with Google Calendar, Apple Calendar, or `.ics` export yet.
- No drag-and-drop rescheduling unless it is trivially safe to add during implementation.
- No redesign of the server AI/ASR pipeline beyond what the workspace needs to consume.

## Primary UX Direction

The interface becomes a family schedule board that feels closer to a school timetable than a dashboard of cards.

Core behaviors:

- `Week` view is the default and behaves like a timetable.
- `Day` view shows a dense agenda for a single date.
- `Month` view shows a calendar grid with item counts and conflict markers.
- The left side remains member-aware.
- The center becomes the schedule surface.
- The right side becomes dynamic: intake, reminders, urgent items, and activity feed.

Visual direction:

- Flat, bright, and precise.
- Teal primary actions.
- Warm orange accents for upcoming reminders and active items.
- Red for conflicts.
- Subtle gradient or pattern background only if it helps hierarchy, not decoration.
- Use motion sparingly and intentionally.

## Information Architecture

### Global Header

- App title and family name.
- Provider status for AI and ASR.
- View switcher: `Day`, `Week`, `Month`.
- Today button.
- Quick add and intake entry actions.

### Left Rail

- Family members.
- Selected member highlight.
- Member management actions.
- Optional status chips for role or availability.

### Main Workspace

Depends on the selected view:

- Day: one-day agenda with time blocks and a dense list.
- Week: timetable grid with days across the top and times down the side.
- Month: compact month calendar with daily aggregates.

### Right Rail

- Intelligent intake.
- Reminder preview and upcoming reminder list.
- Waterfall-style activity feed.
- Conflicts and pending items.

## Calendar Models

### Plan Fields

Add reminder-related fields to the existing plan model:

- `reminderEnabled: boolean`
- `reminderMinutesBefore: 0 | 5 | 15 | 30 | 60 | 120`
- `reminderChannel: 'in-app' | 'browser'`
- `viewColor`: derived from owner or tag, not user-edited

### View Computation

Shared helpers should derive:

- Current day agenda items.
- Week grid placement.
- Month summaries.
- Reminder due list.
- Waterfall feed ordering.

The view model should stay pure and testable.

### Conflict Rendering

Conflicts continue to be detected by the same owner/time overlap rule. In timetable views:

- Conflicted items occupy visible blocks with red edge treatment.
- Month view shows a conflict dot or badge on the date cell.
- Right rail lists grouped conflicts and offers quick jump-to-item links.

## Dynamic Display

The waterfall-style activity feed is a narrow vertical list that sorts by urgency and change recency.

Recommended ordering:

- Upcoming reminder within the next 24 hours.
- Plans starting soon.
- Newly created AI draft awaiting confirmation.
- Recent status changes.
- Completed items.

The feed should not become a second schedule; it is a summary/attention surface. Each entry should remain compact and clickable.

Motion guidelines:

- Fade/slide the feed items on initial render.
- Use gentle transitions for view changes.
- Highlight the current time line in week/day views.
- Use pulse or emphasis only for imminent reminders, not every item.

## Reminder Behavior

Reminders are stored locally with each plan and can be configured when creating or editing a plan.

Supported reminder settings:

- No reminder.
- 5 minutes before.
- 15 minutes before.
- 30 minutes before.
- 60 minutes before.
- 120 minutes before.

Client behavior:

- Show reminder badges on plan cards.
- Show a "due soon" list on the right rail.
- Optionally request browser notification permission, but never depend on it.
- If browser notifications are not available, keep reminders visible in-app.

## Data Flow

1. User creates a plan manually or through AI intake.
2. AI draft opens the plan form for confirmation.
3. On save, the plan is stored locally with reminder metadata.
4. Calendar helpers compute day/week/month layouts and reminder queues.
5. The right rail updates with feed items, reminder due items, and conflicts.
6. Browser notification support is optional and only supplements the in-app reminder surface.

## Technical Design

Keep the current stack:

- React
- TypeScript
- Vite
- Express backend proxy
- localStorage

Add focused modules:

- `client/src/lib/calendar.ts`: pure timetable, month, and reminder computations.
- `client/src/lib/calendar.test.ts`: tests for schedule placement and reminder queueing.
- `client/src/components/CalendarWorkspace.tsx`: orchestration of day/week/month surface.
- `client/src/components/CalendarView.tsx`: view-specific rendering.
- `client/src/components/ActivityFeed.tsx`: waterfall-style summary list.
- `client/src/components/ReminderPanel.tsx`: reminder controls and upcoming reminders.

Keep AI intake and member filtering as existing capabilities, but wire them into the calendar workspace.

## Error Handling

- Invalid reminder settings should fall back to `no reminder`.
- If browser notifications are denied, show a harmless notice and keep the in-app reminder list.
- If a timetable layout cannot compute a placement, render the item in a fallback agenda list.
- Existing AI and ASR failures continue to fall back to manual entry.

## Testing

Required tests:

- Day/week/month schedule computation.
- Reminder queue computation.
- Conflicting event placement in timetable mode.
- Existing tests for conflict, stats, shared schema, and AI provider behavior continue to pass.

Required browser verification:

- Day view renders.
- Week timetable renders.
- Month calendar renders.
- Reminder badges appear on plans with reminder settings.
- Waterfall feed updates after plan creation and status changes.
- AI intake still opens the confirmation form.
- Mobile view remains readable.

## Acceptance Criteria

- The main workspace behaves like a timetable/calendar rather than a loose dashboard.
- The user can switch between `day`, `week`, and `month` views.
- Reminders can be configured per plan and are visible in the UI.
- The right rail contains a dynamic activity feed with meaningful motion.
- Conflict and AI intake workflows still work.
- The redesign is visually stronger than the current layout and stays usable on mobile.
- The result is committed and pushed to the configured remote repository.

