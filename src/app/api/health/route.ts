import { NextResponse } from "next/server";
import { generateWithFallback, getGeminiClient } from "@/lib/gemini";

/**
 * GET /api/health — Tests configured AI API keys with a minimal prompt
 * without exposing any secret values.
 */
export async function GET() {
  const configured = {
    gemini: Boolean(process.env.GEMINI_API_KEY),
    groq: Boolean(process.env.GROQ_API_KEY),
    sandbase: Boolean(process.env.SANDBASE_API_KEY),
  };

  if (!configured.gemini && !configured.groq && !configured.sandbase) {
    return NextResponse.json(
      { ok: false, configured, error: "No AI API keys configured." },
      { status: 500 }
    );
  }

  try {
    const ai = getGeminiClient();
    const res = await generateWithFallback(ai, {
      contents: "Reply with OK.",
      config: { temperature: 0 },
    });
    return NextResponse.json({
      ok: Boolean(res.text),
      configured,
      reply: (res.text ?? "").trim().slice(0, 40),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        configured,
        error: err instanceof Error ? err.message : "API key test failed.",
      },
      { status: 500 }
    );
  }
}
