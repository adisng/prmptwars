# Year-in-Review Analyst

A GenAI-powered web application that turns a person's or team's year of raw activity logs and journal notes into an honest, evidence-grounded reflection. Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS** (Neo-Brutalist UI), **NextAuth v4 (JWT, no database)**, and the **Google Gemini API** (`gemini-3.8-flash-lite` primary with automatic Flash + Groq/Sandbase fallback).

## Features (5-Step Connected Flow)

1. **`01 UPLOAD`**: Ingests **journal notes, calendar exports, expense or activity CSVs, project logs, and retrospectives** (individual or team) with PapaParse validation—or click **TRY SAMPLE DATA →** for an instant demo. Guest mode is restricted to sample data server-side.
2. **`02 ANALYSIS`**: Uncovers **Patterns**, **Turning Points**, and **Blind Spots** using Gemini structured JSON (`responseSchema`)—every insight is tied to inline `Evidence //` quotes/datapoints, color-coded confidence badges, and plain-language low-confidence caveats (`aria-describedby`).
3. **`03 ASK`**: Grounded Q&A chat including a one-click **"Which months drained me the most, and why?"** chip, backed by dynamically budgeted dataset context and cached digests.
4. **Challenge or Reshape Conclusions**: Push back on any insight via a modal dialog; Gemini re-evaluates the original data and either **revises** it (with a two-panel `Previously → Now` diff) or **defends** it.
5. **`04 PLAN`**: Generates 3–5 concrete next-year goals, each visibly linked back to `Based on: {goal.rationale_pattern}`.
6. **`05 STORY`**: Filters out private insights *before* `/api/story` (`src/lib/privacy.ts`), shows a high-contrast redacted banner, renders markdown via lazy-loaded `react-markdown`, and provides **Copy** + **Download .md**.

## Architecture & Security

```
Browser (ReviewContext, no DB)
  ──▶ src/middleware.ts (1MB body cap, JWT auth, 30/min user & 15/min guest rate limits)
  ──▶ src/lib/auth-guard.ts (requireSession() inside every protected API route)
  ──▶ src/lib/schemas.ts (strict Zod request validation)
  ──▶ src/lib/contextBudget.ts (proportional token budget + bounded LRU/TTL digest cache)
  ──▶ src/lib/gemini.ts:
        Gemini (gemini-3.8-flash-lite → gemini-3.8-flash → gemini-2.5-flash)
          └─▶ Groq (llama-3.1-8b-instant)
                └─▶ Sandbase (gpt-4o-mini)
```

- **Auth & Privacy**: `src/lib/auth.ts` uses NextAuth v4 JWT sessions (no database, nothing about your year is persisted). Guests get a signed `role: "guest"` JWT; custom CSV/journal uploads are rejected with `403` on `/api/analyze`. `redirect()` restricts `callbackUrl` to same-origin paths.
- **Health Check**: `GET /api/health` (wired to the **IMPLEMENTATION TEST** button) reports configured providers and only runs a live AI ping when authenticated.
- **Security Headers (`next.config.mjs`)**: `Content-Security-Policy` (no `unsafe-eval`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
- **Known Limitation (Rate Limiting)**: `src/middleware.ts` uses an in-memory per-instance `Map`. In multi-instance production deployments, replace it with Redis/Upstash or an edge WAF (Cloud Armor / Vercel WAF).

## Efficiency & Context Guardrails

- **Dynamic Context Budgeting (`src/lib/contextBudget.ts`)**: Allocates char budget from `MODEL_CONTEXT_WINDOW_TOKENS - RESERVED_OUTPUT_TOKENS` (~4 chars/token) across CSV and journal text in both `/api/chat` and `/api/challenge`, preserves head+tail rows with `[... N rows omitted ...]` markers, and trims chat history dynamically (`trimHistoryToBudget`).
- **Bounded Digest Cache (True LRU + TTL)**: SHA-256-keyed cache (`MAX_CACHE_ENTRIES = 100`, 30m TTL) with hit promotion in `src/lib/contextBudget.ts`, populated by `/api/analyze` and reused by `/api/chat` and `/api/challenge`.
- **Timeout Safety**: `withTimeout` in `src/lib/gemini.ts` clears timers via `.finally()`, and OpenAI-compatible fallbacks use `AbortController` (`12s`).
- **Render & Bundle Optimization**: `ReviewContext.tsx` splits `ReviewStateContext` and `ReviewActionsContext` (`useReviewActions()` avoids state-driven re-renders), `InsightCard` uses `React.memo`, `AnalysisSection` uses `useMemo`/`useCallback`, and `react-markdown` is lazy-loaded via `next/dynamic`.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set:
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   AUTH_SECRET=your_random_32_byte_secret
   AUTH_URL=http://localhost:3000
   # Optional: Google OAuth (leave blank to use Guest mode only)
   AUTH_GOOGLE_ID=
   AUTH_GOOGLE_SECRET=
   # Optional: model overrides & fallbacks
   GEMINI_MODEL=gemini-3.8-flash-lite
   GROQ_API_KEY=
   GROQ_MODEL=llama-3.1-8b-instant
   SANDBASE_API_KEY=
   ```

3. Run locally:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Testing & Verification

```bash
npm run lint          # TypeScript check (tsc --noEmit)
npm test              # Vitest suite (25 files, 68 tests)
npm run test:coverage # V8 coverage report (81.48% lines overall; 89.18% lib/)
npm run build         # Production Next.js build
```

- **API routes** (`src/app/api/__tests__/`): `analyze` (incl. guest `403`), `chat`, `challenge`, `plan`, `story`, `health` (auth-gated live check), `routes`
- **Auth & Security** (`src/lib/__tests__/`, `src/__tests__/`): `auth-guard.test.ts`, `auth.test.ts` (role/JWT/session + open-redirect protection), `middleware.test.ts`, `security.test.ts`
- **Components** (`src/components/__tests__/`): `LoginScreen`, `UploadSection` (incl. guest mode), `InsightCard`, `ChatSection`, `PlanSection`, `StorySection` (redaction + payload exclusion), `LoadingScreen`, `AnalysisLoader`, `BrutalButton`
- **State & Utilities** (`src/context/__tests__/`, `src/lib/__tests__/`): `ReviewContext`, `csv`, `gemini` (fallback chain), `sanitize`, `privacy`, `contextBudget`
