import { NextRequest, NextResponse } from "next/server";
import { generateWithFallback, getGeminiClient } from "@/lib/gemini";
import { sanitizeText } from "@/lib/sanitize";
import { StoryRequestSchema } from "@/lib/schemas";
import { requireSession } from "@/lib/auth-guard";

const STORY_SYSTEM_PROMPT = `You are a thoughtful writer compiling a warm, honest, readable 200-300 word Year-in-Review narrative.
CRITICAL PRIVACY RULE: You are ONLY given non-private insights. Do not invent or reference any omitted/private topics.
Write in first person ("I") or second person ("You") — use first person ("This year...") so it reads like a shareable personal or team reflection. Keep it between 200 and 300 words, grounded in the provided insights.`;

/**
 * POST /api/story — Compiles only non-private insights into a 200–300 word narrative.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession();
    if (auth.response) return auth.response;

    const rawBody = await req.json();
    const parsedBody = StoryRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error:
            "All insights are marked private. Unmark at least one insight to generate a shareable story.",
        },
        { status: 400 }
      );
    }
    const publicInsights = parsedBody.data.publicInsights;

    if (publicInsights.length === 0) {
      return NextResponse.json(
        {
          error:
            "All insights are marked private. Unmark at least one insight to generate a shareable story.",
        },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();
    const response = await generateWithFallback(ai, {
      contents: `Non-private insights to include:\n${sanitizeText(JSON.stringify(publicInsights), 16000)}`,
      config: {
        systemInstruction: STORY_SYSTEM_PROMPT,
        temperature: 0.6,
      },
    });

    return NextResponse.json({
      story: response.text ?? "Could not generate story.",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate story.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
