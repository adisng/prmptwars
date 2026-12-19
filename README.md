# Year-in-Review Analyst

A GenAI-powered web application that transforms a person's or team's year of raw activity logs and journal notes into an honest, evidence-grounded reflection. Built with **Next.js 14 (App Router)**, **Tailwind CSS**, and the **Google Gemini API** (`gemini-2.0-flash`).

## Features

1. **Multi-Format Data Ingestion**: Turns a person's or team's year of **journal notes, calendar exports, expense or activity CSVs, project logs, and retrospectives** into structured context—or click **Try Sample Data** for an instant demo.
2. **Honest, Insight-Rich Reflection**: Uses Gemini (`responseSchema`) for **uncovering patterns, turning points, and blind spots**—with a brief honest executive summary, **every insight tied to specific evidence** inline, and **a plain admission when the evidence is thin** (visible low-confidence badges + caveat text).
3. **Interactive Q&A**: Let users **ask anything about their year, such as "which months drained me most, and why?"** (including a one-click suggested question chip), grounded in the uploaded dataset and conversation history.
4. **Challenge or Reshape Conclusions**: Push back on any insight; Gemini re-evaluates the original data and either **revises** it (with a visible `Previously → Now` diff) or **defends** it with clearer evidence.
5. **A Realistic Plan for the Year Ahead**: Generates 3–5 concrete goals, each explicitly linked back to the insight that motivated it.
6. **A Shareable Year-in-Review Story**: Leaves out anything the user marks private (with visible strikethroughs and an exclusion confirmation banner) and compiles non-private insights into a 200–300 word narrative with one-click copy.

## Efficiency & Context Guardrails

- **Dynamic Context Budgeting (`src/lib/contextBudget.ts`)**: Computes character budget from the model context window minus reserved output tokens (~4 chars/token), splits proportionally across CSV and journal data, preserves head+tail rows with explicit `[... N rows omitted ...]` markers, and trims chat history dynamically to the remaining budget (`trimHistoryToBudget`).
- **Digest Caching**: `hashDataset`, `getCachedDatasetDigest`, and `setCachedDatasetDigest` provide SHA-256-keyed in-memory caching for dataset digests.
- **Render Optimization**: `InsightCard` is wrapped in `React.memo`, derived insight groups use `useMemo` in `AnalysisSection.tsx`, and handlers use `useCallback`.

## Architecture & Security

```
Browser (ReviewContext) ──▶ src/middleware.ts (30 req/min/IP, 1MB cap)
                                │
                                ▼
                     Next.js /api/* Routes
            (sanitize.ts + contextBudget.ts + gemini.ts)
                                │
                                ▼
         Gemini Flash (3.8-flash → 3.8-flash-lite → 2.5-flash)
                     └─▶ Groq fallback (llama-3.3-70b-versatile)
```

- **Known Limitation (Rate Limiting)**: `src/middleware.ts` uses an in-memory per-instance `Map` for rate limiting (`30 req/min` per IP). In multi-instance production deployments, replace this with a shared store such as Redis/Upstash or an edge/WAF limiter (e.g., Cloud Armor or Vercel WAF).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure your Gemini API key in `.env.local`:
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(The API key is used server-side only in `/app/api/*` routes and is never exposed to the browser.)*

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Running Tests & Build

```bash
npm test
npm run test:coverage
npm run build
```

### Testing Coverage
- **API routes** (`src/app/api/__tests__/`): `analyze.test.ts` (validation, malformed JSON, schema enforcement), `challenge.test.ts` (`revised` and `defended` verdicts), `story.test.ts` (verifies private insights are excluded from Gemini prompts), and `routes.test.ts`.
- **Components** (`src/components/__tests__/InsightCard.test.tsx`): React Testing Library + jsdom tests for low-confidence caveats, private strikethrough/badge, and challenge dialog submission.
- **Utilities** (`src/lib/__tests__/`): CSV parsing, Gemini response schema validation, input sanitization/context sampling, and `partitionInsightsByPrivacy`.

## Sample Data Demo

1. Open the app and click **Try Sample Data**.
2. Click **Run Evidence-Grounded Analysis**.
3. Explore the **Analysis & Q&A** tab: ask a follow-up question or click **Challenge this** on any insight.
4. Switch to **3. Plan** and click **Generate My Plan**.
5. Mark an insight as **Private**, switch to **4. Share**, and click **Generate Shareable Story**.
