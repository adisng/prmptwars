import { NextRequest, NextResponse } from "next/server";
import {
  analysisResponseSchema,
  generateWithFallback,
  getGeminiClient,
  validateAnalysisResult,
} from "@/lib/gemini";
import { sanitizeText } from "@/lib/sanitize";
import { hashDataset, setCachedDatasetDigest } from "@/lib/contextBudget";
import { AnalyzeRequestSchema } from "@/lib/schemas";
import { requireSession } from "@/lib/auth-guard";
import { SAMPLE_CSV, SAMPLE_JOURNAL } from "@/lib/sampleData";

const ANALYSIS_SYSTEM_PROMPT = `You are the Year-in-Review Analyst, an honest, evidence-grounded analytical engine.
Your job is to transform a person's or team's raw year-in-review data (CSV activity logs and/or freeform journal notes) into a rigorous, truthful reflection.

STRICT RULES:
1. Every single insight MUST be grounded in specific evidence from the user's data. Quote exact text from the journal or cite exact dates/categories/values from the CSV in "evidence_quote_or_datapoint".
2. Identify:
   - "pattern": recurring themes or monthly trends across time
   - "turning_point": notable shifts in behavior, mood, or activity
   - "blind_spot": unexamined gaps, contradictions, or risks implied by the data
3. HONESTY OVER CONFIDENCE: When evidence is thin, sparse, or missing for a period or claim, you MUST set "confidence_level" to "low" and provide an explicit "caveat" sentence (e.g., "Based on only 1 data point in March, this pattern is tentative."). Never fabricate certainty.
4. Aim for 5 to 8 high-signal insights total, covering all three categories where data supports them.`;

/**
 * POST /api/analyze — Sanitizes CSV/journal inputs, calls Gemini (with fallback)
 * using analysisResponseSchema, caches the dataset digest, and returns structured insights.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession();
    if (auth.response) return auth.response;

    const rawBody = await req.json();
    const parsedBody = AnalyzeRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }
    const csvRawText = sanitizeText(parsedBody.data.csvRawText);
    const journalNotes = sanitizeText(parsedBody.data.journalNotes);

    if (auth.session.role === "guest") {
      const isSample =
        csvRawText === SAMPLE_CSV.trim() &&
        journalNotes === SAMPLE_JOURNAL.trim();
      if (!isSample) {
        return NextResponse.json(
          {
            error:
              "Guest mode supports sample data only. Sign in with Google to analyze your own files.",
          },
          { status: 403 }
        );
      }
    }

    if (!csvRawText && !journalNotes) {
      return NextResponse.json(
        { error: "Please provide CSV data or journal notes to analyze." },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    const userPrompt = `Analyze the following year-in-review data:

--- ACTIVITY CSV ---
${csvRawText || "(No CSV data provided)"}

--- JOURNAL / RETROSPECTIVE NOTES ---
${journalNotes || "(No journal notes provided)"}`;

    const response = await generateWithFallback(ai, {
      contents: userPrompt,
      config: {
        systemInstruction: ANALYSIS_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        temperature: 0.3,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini.");
    }

    const parsed = JSON.parse(text);
    if (!validateAnalysisResult(parsed)) {
      throw new Error("Gemini response did not match expected schema.");
    }

    const digestHash = hashDataset(csvRawText, journalNotes);
    setCachedDatasetDigest(digestHash, parsed.summary);

    return NextResponse.json(parsed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
