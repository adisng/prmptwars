import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth-guard";
import { generateWithFallback, getGeminiClient } from "@/lib/gemini";

/**
 * GET /api/health — Reports which AI providers are configured.
 * Only runs a live minimal AI ping when called with an authenticated session
 * to prevent unauthenticated quota abuse.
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

  const auth = await requireSession();
  if (auth.response) {
    return NextResponse.json({
      ok: true,
      configured,
      liveCheck: false,
    });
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
      liveCheck: true,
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
