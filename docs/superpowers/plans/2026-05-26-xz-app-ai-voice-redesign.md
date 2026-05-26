# XZ_APP AI Voice Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate the current app into the valid `XZ_APP` Git repository, restructure it into a client/server/shared monorepo, redesign the UI, and add backend-proxied AI/ASR intelligent plan intake with mock defaults.

**Architecture:** The project becomes a TypeScript monorepo. `client` contains the React/Vite app and calls local `/api/*`; `server` contains an Express backend with provider adapters; `shared` contains request/response types and validation helpers used by both sides. The client stores confirmed plans in localStorage, while the server owns external provider credentials and parsing/transcription calls.

**Tech Stack:** React, Vite, TypeScript, Vitest, Express, Multer, concurrently, localStorage, Fetch API.

---

## File Structure

- `XZ_APP/package.json`: root workspace scripts and shared dependencies.
- `XZ_APP/.gitignore`: excludes dependencies, builds, env files, logs, generated artifacts.
- `XZ_APP/.env.example`: documents LLM and ASR provider configuration.
- `XZ_APP/client/*`: migrated React/Vite app.
- `XZ_APP/server/src/index.ts`: Express server bootstrap.
- `XZ_APP/server/src/config.ts`: environment-driven provider config.
- `XZ_APP/server/src/providers/llm.ts`: mock and OpenAI-compatible LLM parsing.
- `XZ_APP/server/src/providers/asr.ts`: mock and HTTP ASR transcription.
- `XZ_APP/server/src/parse/mockParser.ts`: deterministic parser used by mock LLM and tests.
- `XZ_APP/server/src/*.test.ts`: server tests.
- `XZ_APP/shared/src/schema.ts`: shared types and validation helpers.
- `XZ_APP/shared/src/schema.test.ts`: schema tests.
- `XZ_APP/client/src/components/IntakePanel.tsx`: text/voice intelligent intake UI.
- `XZ_APP/client/src/lib/api.ts`: client API calls.
- `XZ_APP/client/src/styles.css`: redesigned UI.

---

### Task 1: Migrate into `XZ_APP` and Establish Git Baseline

**Files:**
- Create/modify files under `XZ_APP/`.
- Preserve source files in current root until verification completes.

- [ ] **Step 1: Copy relevant files**

Copy these paths from current root to `XZ_APP`:

```text
data/
docs/
src/ -> client/src/
index.html -> client/index.html
tsconfig.json -> client/tsconfig.json
tsconfig.node.json -> client/tsconfig.node.json
vite.config.ts -> client/vite.config.ts
task_plan.md
findings.md
progress.md
```

Do not copy `node_modules`, `dist`, `.git`, `.superpowers`, `.playwright-mcp`, screenshots, or TypeScript build info.

- [ ] **Step 2: Create root `.gitignore`**

Create `XZ_APP/.gitignore`:

```gitignore
node_modules/
dist/
client/dist/
server/dist/
coverage/
.env
.env.*
!.env.example
*.log
*.tsbuildinfo
.DS_Store
.playwright-mcp/
.superpowers/
```

- [ ] **Step 3: Create root `.env.example`**

Create `XZ_APP/.env.example`:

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

- [ ] **Step 4: Verify target is a Git repository**

Run in `XZ_APP`: `git status --short`

Expected: command succeeds and shows copied files as untracked.

---

### Task 2: Configure Monorepo Tooling

**Files:**
- Create/modify: `XZ_APP/package.json`
- Create: `XZ_APP/tsconfig.json`
- Modify: `XZ_APP/client/package.json` if copied, or remove it if root owns dependencies.
- Modify: `XZ_APP/client/vite.config.ts`

- [ ] **Step 1: Create root package scripts**

Create `XZ_APP/package.json`:

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:client": "vite --host 0.0.0.0 --config client/vite.config.ts",
    "dev:server": "tsx watch server/src/index.ts",
    "build": "tsc -b shared server client && vite build --config client/vite.config.ts",
    "test": "vitest run",
    "preview": "vite preview --host 0.0.0.0 --config client/vite.config.ts"
  },
  "dependencies": {
    "@vitejs/plugin-react": "^5.0.0",
    "concurrently": "^9.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.4.0",
    "express": "^4.18.0",
    "multer": "^1.4.5-lts.1",
    "vite": "^7.0.0",
    "typescript": "^5.8.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/multer": "^1.4.12",
    "@types/node": "^24.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "jsdom": "^26.0.0",
    "tsx": "^4.19.0",
    "vitest": "^3.2.0"
  }
}
```

- [ ] **Step 2: Create root TypeScript references**

Create `XZ_APP/tsconfig.json`:

```json
{
  "files": [],
  "references": [
    { "path": "./shared" },
    { "path": "./server" },
    { "path": "./client" }
  ]
}
```

- [ ] **Step 3: Install dependencies**

Run in `XZ_APP`: `npm install`

Expected: dependencies install and `package-lock.json` is created.

---

### Task 3: Add Shared Types and Validation

**Files:**
- Create: `XZ_APP/shared/tsconfig.json`
- Create: `XZ_APP/shared/src/schema.ts`
- Create: `XZ_APP/shared/src/schema.test.ts`

- [ ] **Step 1: Create shared tsconfig**

Create `shared/tsconfig.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "outDir": "dist"
  },
  "include": ["src"]
}
```

- [ ] **Step 2: Write schema test**

Create `shared/src/schema.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { isPlanDraft, normalizeConfidence } from './schema';

describe('shared schema', () => {
  it('validates a complete plan draft', () => {
    expect(isPlanDraft({
      title: '请假看儿子篮球赛',
      date: '2026-05-29',
      startTime: '15:00',
      endTime: '17:00',
      ownerId: 'dad',
      relatedMemberIds: ['son'],
      tag: '活动',
      priority: 'high',
      status: 'pending',
      notes: '确认请假流程'
    })).toBe(true);
  });

  it('normalizes confidence into a 0-1 range', () => {
    expect(normalizeConfidence(2)).toBe(1);
    expect(normalizeConfidence(-1)).toBe(0);
  });
});
```

- [ ] **Step 3: Implement shared schema**

Create `shared/src/schema.ts`:

```ts
export type PlanStatus = 'draft' | 'pending' | 'active' | 'in_progress' | 'done' | 'cancelled';
export type PlanPriority = 'low' | 'normal' | 'high';

export interface MemberSummary {
  id: string;
  name: string;
  role: string;
}

export interface StructuredPlanDraft {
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
}

export interface ParsePlanRequest {
  text: string;
  members: MemberSummary[];
  referenceDate: string;
}

export interface ParsePlanResponse {
  draft: StructuredPlanDraft;
  summary: string;
  confidence: number;
  missingFields: string[];
}

export interface AsrResponse {
  text: string;
  provider: string;
}

export function normalizeConfidence(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function isPlanDraft(value: unknown): value is StructuredPlanDraft {
  const draft = value as StructuredPlanDraft;
  return Boolean(
    draft &&
    typeof draft.title === 'string' &&
    typeof draft.date === 'string' &&
    typeof draft.startTime === 'string' &&
    typeof draft.endTime === 'string' &&
    typeof draft.ownerId === 'string' &&
    Array.isArray(draft.relatedMemberIds) &&
    typeof draft.tag === 'string' &&
    ['low', 'normal', 'high'].includes(draft.priority) &&
    ['draft', 'pending', 'active', 'in_progress', 'done', 'cancelled'].includes(draft.status) &&
    typeof draft.notes === 'string'
  );
}
```

- [ ] **Step 4: Verify shared tests**

Run in `XZ_APP`: `npm test -- shared/src/schema.test.ts`

Expected: 2 tests pass.

---

### Task 4: Add Server Proxy and Mock Providers

**Files:**
- Create: `XZ_APP/server/tsconfig.json`
- Create: `XZ_APP/server/src/config.ts`
- Create: `XZ_APP/server/src/parse/mockParser.ts`
- Create: `XZ_APP/server/src/parse/mockParser.test.ts`
- Create: `XZ_APP/server/src/providers/llm.ts`
- Create: `XZ_APP/server/src/providers/asr.ts`
- Create: `XZ_APP/server/src/index.ts`

- [ ] **Step 1: Create server config and tests**

Implement config with `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `ASR_PROVIDER`, `ASR_ENDPOINT`, `ASR_API_KEY`, and `PORT`, defaulting providers to `mock`.

- [ ] **Step 2: Implement deterministic mock parser**

Mock parser should:

- Match member names in text to `ownerId` and `relatedMemberIds`.
- Detect "周五" relative to `referenceDate`.
- Detect "下午三点" or "15点" as `15:00`.
- Default duration to 2 hours.
- Return a `ParsePlanResponse`.

- [ ] **Step 3: Implement LLM provider**

Provider behavior:

- `mock`: use deterministic parser.
- `openai-compatible`: POST to `${LLM_BASE_URL}/chat/completions`, parse JSON content from first choice, validate with shared schema, normalize confidence.
- Missing API key for real provider returns a clear error.

- [ ] **Step 4: Implement ASR provider**

Provider behavior:

- `mock`: return sample transcript.
- `http`: forward audio buffer to `ASR_ENDPOINT` with optional bearer token and return response text.

- [ ] **Step 5: Implement Express routes**

Routes:

- `GET /api/health`
- `POST /api/ai/parse-plan`
- `POST /api/asr/transcribe`

- [ ] **Step 6: Verify server tests**

Run in `XZ_APP`: `npm test -- server/src`

Expected: mock parser and config tests pass.

---

### Task 5: Update Client Build Paths and API Layer

**Files:**
- Modify: `XZ_APP/client/tsconfig.json`
- Modify: `XZ_APP/client/tsconfig.node.json`
- Modify: `XZ_APP/client/vite.config.ts`
- Create: `XZ_APP/client/src/lib/api.ts`
- Modify: `XZ_APP/client/src/types.ts`

- [ ] **Step 1: Make client compile in subdirectory**

Client Vite config should set root to `client`, proxy `/api` to `http://localhost:8787`, and keep Vitest jsdom environment.

- [ ] **Step 2: Add API client**

Create typed functions:

- `getHealth()`
- `parsePlanText(request)`
- `transcribeAudio(blob)`

Each function should throw readable errors on non-2xx responses.

- [ ] **Step 3: Align client draft type**

Ensure client `PlanDraft` can accept shared `StructuredPlanDraft` and then save as a normal `Plan`.

- [ ] **Step 4: Verify client tests still pass**

Run in `XZ_APP`: `npm test -- client/src/lib`

Expected: conflict and stats tests pass.

---

### Task 6: Add Intelligent Intake UI

**Files:**
- Create: `XZ_APP/client/src/components/IntakePanel.tsx`
- Modify: `XZ_APP/client/src/App.tsx`

- [ ] **Step 1: Add intake component**

`IntakePanel` should support:

- Textarea for natural-language description.
- Button to parse text.
- Button to start/stop browser recording when `MediaRecorder` exists.
- Button to send recording to ASR and then parse transcript.
- Display provider status, transcript, summary, confidence, missing fields, and parse errors.
- Emit a `PlanDraft` to parent for confirmation in existing `PlanForm`.

- [ ] **Step 2: Wire intake into App**

App should:

- Fetch `/api/health` on load.
- Pass members and current date to parse requests.
- Open existing `PlanForm` with AI-generated draft.
- Preserve manual and template creation flows.

- [ ] **Step 3: Backend offline fallback**

If health or parse calls fail, show a notice and keep manual entry buttons usable.

---

### Task 7: Redesign UI

**Files:**
- Modify: `XZ_APP/client/src/styles.css`
- Modify component markup only when needed for layout classes.

- [ ] **Step 1: Apply visual system**

Use:

- Warm page background.
- Deep ink text.
- Teal primary actions.
- Amber activity accents.
- Red conflict indicators.
- Stronger spacing and section hierarchy.

- [ ] **Step 2: Improve layout**

Desktop:

- Header spans full width.
- Left rail for members.
- Main timeline column.
- Right rail for intake and attention.

Mobile:

- Single column.
- Intake appears before timeline.
- Buttons wrap without text overlap.

- [ ] **Step 3: Add states**

Add visible focus, hover, disabled, empty, warning, and success states.

---

### Task 8: Verification, Commit, and Delivery

**Files:**
- No new files expected unless verification reveals defects.

- [ ] **Step 1: Run tests**

Run in `XZ_APP`: `npm test`

Expected: all tests pass.

- [ ] **Step 2: Run build**

Run in `XZ_APP`: `npm run build`

Expected: TypeScript build and Vite build pass.

- [ ] **Step 3: Start dev stack**

Run in `XZ_APP`: `npm run dev`

Expected:

- Server at `http://localhost:8787`.
- Client at Vite local URL.

- [ ] **Step 4: Browser verification**

Verify:

- Redesigned UI renders on desktop and mobile.
- Manual plan creation works.
- Mock text intake creates a draft.
- Mock ASR creates a transcript and draft.
- Confirmed AI draft saves to timeline.
- Conflict highlighting still works.

- [ ] **Step 5: Commit**

Run in `XZ_APP`:

```bash
git add .
git commit -m "feat: add AI voice intake workspace"
git status --short
```

Expected: commit succeeds and status is clean.

---

## Self-Review

Spec coverage:

- Repository migration: Tasks 1 and 8.
- Git management: Tasks 1 and 8.
- Monorepo architecture: Tasks 2, 3, 4, and 5.
- Backend proxy: Task 4.
- Mock and OpenAI-compatible LLM: Task 4.
- Mock and HTTP ASR: Task 4.
- Intelligent intake: Task 6.
- Manual fallback: Task 6 and browser verification.
- UI redesign: Task 7.
- Tests/build/browser verification: Task 8.

Placeholder scan:

- The plan avoids unfinished placeholder markers. Implementation details that are larger than a short snippet are specified by exact behavior, file paths, and verification commands.

Type consistency:

- Shared `StructuredPlanDraft` maps to client `PlanDraft`.
- Provider responses use shared parse and ASR response types.
- Server routes match the approved spec endpoints.

