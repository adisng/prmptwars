# Year-in-Review Analyst

A GenAI-powered web application that transforms a person's or team's year of raw activity logs and journal notes into an honest, evidence-grounded reflection. Built with **Next.js 14 (App Router)**, **Tailwind CSS**, and the **Google Gemini API** (`gemini-2.0-flash`).

## Features

1. **Data Ingestion**: Upload or paste a Calendar/Activity CSV (`date, category, description, amount_or_duration`) and/or freeform Journal/Retrospective Notes, or click **Try Sample Data** for an instant demo.
2. **Evidence-Grounded Analysis Engine**: Uses Gemini structured JSON output (`responseSchema`) to surface patterns, turning points, and blind spots—each tied to a specific quote or datapoint, with explicit low-confidence caveats when evidence is thin.
3. **Interactive Q&A**: Chat with the analyst grounded in your original dataset, prior analysis, and conversation history.
4. **Challenge / Reshape Conclusions**: Push back on any insight; Gemini re-evaluates the original data and either revises the conclusion (marked `revised`) or defends it with stronger evidence.
5. **Action Plan Generation**: Generates 3–5 concrete, realistic goals tied directly to your finalized insights.
6. **Shareable Story & Privacy Redaction**: Mark sensitive insights as private (visibly struck through and hidden from story), then compile non-private insights into a 200–300 word narrative with one-click copy.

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
npm run build
```

## Sample Data Demo

1. Open the app and click **Try Sample Data**.
2. Click **Run Evidence-Grounded Analysis**.
3. Explore the **Analysis & Q&A** tab: ask a follow-up question or click **Challenge this** on any insight.
4. Switch to **3. Plan** and click **Generate My Plan**.
5. Mark an insight as **Private**, switch to **4. Share**, and click **Generate Shareable Story**.
