# Task Plan: XZ_APP Repository Migration, UI Redesign, and AI Voice Intake

## Goal
Move the current XZ-APP project into a new Git-managed `XZ_APP` folder, improve the UI quality, and add an extensible AI plus speech-recognition intake workflow for automatically creating family plans from voice/text.

## Current Phase
Phase 5

## Phases

### Phase 1: Requirements & Discovery
- [x] Capture user request
- [x] Inspect current project files and runtime state
- [x] Clarify repository target and AI integration boundary
- [x] Document findings in `findings.md`
- **Status:** complete

### Phase 2: Design Approval
- [x] Propose 2-3 implementation approaches with tradeoffs
- [x] Present the chosen design for approval
- [x] Write approved spec under `docs/superpowers/specs`
- **Status:** complete

### Phase 3: Implementation Planning
- [x] Write implementation plan under `docs/superpowers/plans`
- [x] Self-review plan for coverage
- **Status:** complete

### Phase 4: Implementation
- [x] Migrate project into `XZ_APP`
- [x] Initialize valid Git repository and commit baseline
- [x] Redesign UI
- [x] Add AI provider and speech provider abstractions
- [x] Add AI-assisted plan creation flow with manual fallback
- [x] Test incrementally
- **Status:** complete

### Phase 5: Verification & Delivery
- [x] Run tests and production build
- [x] Browser-check desktop/mobile UI
- [x] Confirm Git status and commits
- [x] Deliver summary and local URL
- **Status:** complete

## Key Questions
1. Should `XZ_APP` be a normal working Git repository folder or a local bare remote plus working clone?
2. Should the AI/voice feature call real provider APIs now, or provide configurable provider adapters with mock/manual fallback first?
3. Which UI direction should the redesign follow for a family operations dashboard?

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Use a design gate before implementation | The request adds new behavior and visual redesign, so implementation needs approval before code changes. |
| Use production-architecture option C for AI/voice | User selected backend proxy architecture so frontend does not expose provider keys and can support local/cloud ASR. |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|

## Notes
- Current project was previously built in `/home/zhang/workspaces/code/codexIDE`.
- Existing `.git` in current project is an empty directory, not a valid repository.
