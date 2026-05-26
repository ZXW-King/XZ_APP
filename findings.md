# Findings & Decisions

## Requirements
- Create or use a local Git-managed repository/folder named `XZ_APP`.
- Migrate all current project data into that folder.
- Put the project under Git management.
- Improve the current page aesthetics.
- Add AI model integration options such as DeepSeek, Codex/OpenAI-compatible providers, or other large models.
- Allow family members to use speech recognition to describe a matter.
- Use the large model to summarize/structure the matter and automatically create a plan item with related members.
- If no large model is bound, keep manual input available.
- Speech recognition must be pluggable: local model or cloud vendor API.

## Research Findings
- Current project lives in `/home/zhang/workspaces/code/codexIDE`.
- Current project root is not a valid Git repository; `git status` reports `fatal: not a git repository`.
- A new `XZ_APP` subdirectory already exists at `/home/zhang/workspaces/code/codexIDE/XZ_APP`.
- `XZ_APP` contains a valid `.git` directory and appears otherwise empty.
- Existing unit tests pass in the current project: 2 files, 7 tests.
- UI design search recommends a data-dense operational dashboard pattern; the raw dark palette is too heavy for a family app, but the operational layout guidance is useful.

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Treat existing `XZ_APP` as target working repository if user approves | It already contains a valid Git repo and no project files, matching the migration request. |
| Use backend proxy for AI and ASR providers | User selected option C; provider keys and endpoint details should stay server-side. |

## Issues Encountered
| Issue | Resolution |
|-------|------------|

## Resources
- Existing requirement document: `data/需求方案.md`
- Existing design spec: `docs/superpowers/specs/2026-05-26-xz-app-web-mvp-design.md`
- Existing implementation plan: `docs/superpowers/plans/2026-05-26-xz-app-web-mvp.md`

## Visual/Browser Findings
- Current UI is functional but plain: card styling, hierarchy, AI intake surface, and member/task affordances need a stronger product design pass.
