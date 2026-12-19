import { NextRequest, NextResponse } from "next/server";
import {
  generateWithFallback,
  getGeminiClient,
  planResponseSchema,
} from "@/lib/gemini";
import { sanitizeText } from "@/lib/sanitize";
import { PlanRequestSchema } from "@/lib/schemas";
import { requireSession } from "@/lib/auth-guard";

const PLAN_SYSTEM_PROMPT = `You are the Year-in-Review Analyst creating a concrete, realistic action plan for next year.
Based on the finalized insights, generate 3 to 5 specific goals.
Each goal MUST tie directly to an identified pattern, turning point, or blind spot in the insights, and propose a concrete, measurable action.`;

/**
 * POST /api/plan — Generates 3–5 concrete next-year goals grounded in finalized insights.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession();
    if (auth.response) return auth.response;

    const rawBody = await req.json();
    const parsedBody = PlanRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: "No insights available to generate a plan." },
        { status: 400 }
      );
    }
    const insights = parsedBody.data.insights;

    if (insights.length === 0) {
      return NextResponse.json(
        { error: "No insights available to generate a plan." },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    const response = await generateWithFallback(ai, {
      contents: `Finalized Insights:\n${sanitizeText(JSON.stringify(insights), 16000)}`,
      config: {
        systemInstruction: PLAN_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: planResponseSchema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini.");
    }

    return NextResponse.json(JSON.parse(text));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate plan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
