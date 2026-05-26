# XZ_APP Migration, Redesign, and AI Voice Intake Design

Date: 2026-05-26

## Context

The existing MVP is a local-first Vite React app for family plan management. It supports members, templates, timeline, conflict highlighting, role filtering, status progression, weekly metrics, and localStorage persistence. The current project root is not a valid Git repository, while `XZ_APP/` already exists as an empty valid Git repository.

The next phase moves the project into `XZ_APP`, improves the UI, and adds a production-shaped AI and speech-recognition intake architecture. The selected architecture is a local Node backend proxy so provider API keys are not exposed in the browser.

## Goals

- Migrate all relevant project files into `XZ_APP`.
- Put the migrated project under Git management with an initial commit.
- Restructure the app into a small monorepo with `client`, `server`, and `shared`.
- Improve the visual quality of the family planning workspace.
- Add an intelligent intake flow that can turn natural language text or speech transcription into a structured plan draft.
- Support mock providers by default so the project works without external keys.
- Support OpenAI-compatible LLM providers such as DeepSeek or OpenAI-compatible gateways through backend configuration.
- Support pluggable ASR through either a mock provider or HTTP forwarding to local/cloud speech recognition APIs.
- Preserve manual plan entry when AI or ASR is not configured.

## Non-Goals

- No user authentication or cloud account system.
- No real-time multi-device sync.
- No production database; browser localStorage remains the plan store for this phase.
- No hardcoded vendor-specific ASR SDK in this phase.
- No browser-side provider API keys.
- No full natural-language model training or custom speech model hosting.

## Repository Migration

Use `/home/zhang/workspaces/code/codexIDE/XZ_APP` as the target Git-managed project.

Migrate:

- `data/需求方案.md`
- `docs/superpowers/specs/*`
- `docs/superpowers/plans/*`
- `src` code, transformed into `client/src`
- `index.html`, transformed into `client/index.html`
- TypeScript/Vite package files, transformed into client/server/shared layout
- planning files if still useful for project continuity

Do not migrate:

- `node_modules`
- `dist`
- `.playwright-mcp`
- `.superpowers`
- old invalid `.git`
- screenshots and generated build artifacts
- TypeScript build info files

Add `.gitignore` covering dependency folders, build outputs, environment files, logs, local Playwright files, and TypeScript build info.

## Architecture

The target project uses a monorepo shape:

```text
XZ_APP/
  client/
    index.html
    src/
  server/
    src/
  shared/
    src/
  data/
  docs/
  package.json
  tsconfig.json
  .env.example
  .gitignore
```

### Client

The client remains a React + TypeScript + Vite application. It owns:

- Family member management.
- Plan creation and editing.
- Timeline and conflict UI.
- Role view.
- Intelligent intake panel.
- Calling local backend routes under `/api/*`.
- Persisting confirmed plans in localStorage.

The client does not read external provider keys.

### Server

The server is a Node + Express TypeScript service. It owns:

- Provider configuration from environment variables.
- LLM parsing endpoint.
- ASR transcription endpoint.
- Provider-specific HTTP calls.
- Mock fallback providers.
- Validation and normalization of model responses.

### Shared

Shared code contains:

- Plan draft schema.
- Member summary type.
- AI parse request/response types.
- ASR response type.
- Provider status type.

Shared code should stay free of browser-only and server-only dependencies.

## API Design

### `GET /api/health`

Returns:

```json
{
  "ok": true,
  "llmProvider": "mock",
  "asrProvider": "mock"
}
```

### `POST /api/ai/parse-plan`

Request:

```json
{
  "text": "周五下午三点爸爸请假看儿子篮球赛",
  "members": [
    { "id": "dad", "name": "爸爸", "role": "容器创建者" }
  ],
  "referenceDate": "2026-05-26"
}
```

Response:

```json
{
  "draft": {
    "title": "请假看儿子篮球赛",
    "date": "2026-05-29",
    "startTime": "15:00",
    "endTime": "17:00",
    "ownerId": "dad",
    "relatedMemberIds": ["son"],
    "tag": "活动",
    "priority": "high",
    "status": "pending",
    "notes": "需要确认请假流程。"
  },
  "summary": "爸爸计划周五下午请假观看儿子的篮球赛。",
  "confidence": 0.82,
  "missingFields": []
}
```

If parsing is incomplete, return a draft with best-effort fields and list missing fields.

### `POST /api/asr/transcribe`

Accepts multipart form data with `audio`.

Response:

```json
{
  "text": "周五下午三点爸爸请假看儿子篮球赛",
  "provider": "mock"
}
```

## Provider Configuration

Add `.env.example`:

```env
PORT=8787
LLM_PROVIDER=mock
LLM_BASE_URL=https://api.deepseek.com
LLM_API_KEY=
LLM_MODEL=deepseek-chat
ASR_PROVIDER=mock
ASR_ENDPOINT=
ASR_API_KEY=
```

Supported LLM providers:

- `mock`: deterministic local parser for development and tests.
- `openai-compatible`: backend `fetch` call to `{LLM_BASE_URL}/chat/completions` using `Authorization: Bearer {LLM_API_KEY}`.

Supported ASR providers:

- `mock`: returns a deterministic sample transcript.
- `http`: forwards uploaded audio to `ASR_ENDPOINT` with optional bearer token.

If a real provider is misconfigured, server routes return a clear 400 or 502 response. The client then keeps manual input available.

## Intelligent Intake Flow

The redesigned app adds an "智能录入" panel.

Flow:

1. User chooses text input or voice input.
2. For text input, the client sends text directly to `/api/ai/parse-plan`.
3. For voice input, the client records audio, sends it to `/api/asr/transcribe`, then sends the returned text to `/api/ai/parse-plan`.
4. The client displays summary, confidence, missing fields, and a prefilled draft.
5. User can adjust the draft in the normal plan form.
6. Only after confirmation is the plan saved into localStorage.

Manual fallback:

- Existing "新建计划" and template workflows remain available.
- If backend is offline, the client shows a non-blocking warning and keeps manual entry usable.

## UI Redesign

The app remains a workspace-first product, not a landing page.

Visual direction:

- Calm operational family dashboard.
- Warm light background.
- Deep ink text.
- Teal primary actions.
- Warm amber family/activity accents.
- Red conflict styling.
- Stronger hierarchy, spacing, and card composition.
- Clear empty states and attention surfaces.

Layout:

- Header: family name, provider status, intelligent intake action.
- Left rail: member selector and member management.
- Main column: metrics, template actions, date filter, timeline grouped by date.
- Right column: intelligent intake, "与我相关", conflicts, pending items.
- Mobile: header first, intake and actions near top, then timeline, then attention panels.

Interaction quality:

- Visible focus states.
- Button hover states.
- Stable card dimensions where possible.
- No nested cards.
- Cards used for plans and repeated attention items only.

## Error Handling

- Backend offline: show "智能服务不可用，仍可手动录入".
- LLM parse failure: keep original text and offer manual form.
- ASR failure: show transcription error and keep text input available.
- Missing parsed fields: mark them in the confirmation panel.
- Storage errors: existing localStorage warning behavior remains.

## Testing

Required automated tests:

- Existing conflict tests continue to pass.
- Existing weekly stats tests continue to pass.
- Server mock LLM parser test.
- Server provider config test.
- Shared schema validation test.

Required manual verification:

- `npm test`
- `npm run build`
- Start full dev stack.
- Browser desktop check.
- Browser mobile check.
- Mock text intake creates a draft and saves after confirmation.
- Mock ASR produces transcript and parse draft.
- Manual entry still works with server disabled or mock provider.
- Git repository in `XZ_APP` has committed project files.

## Acceptance Criteria

- `XZ_APP` is the active project folder and a valid Git repository.
- All relevant project files are migrated into `XZ_APP`.
- Generated artifacts and dependencies are not committed.
- The redesigned UI is visibly more polished and remains usable on mobile.
- The app has a backend proxy with configurable mock and OpenAI-compatible LLM provider.
- The app has a backend ASR route with mock and HTTP provider modes.
- Intelligent intake supports text and voice flows.
- AI-generated plan drafts require user confirmation before saving.
- Manual plan creation remains available.
- Tests and production build pass.

