import { NextRequest, NextResponse } from "next/server";
import {
  GEMINI_MODEL,
  challengeResponseSchema,
  getGeminiClient,
} from "@/lib/gemini";
import {
  compactDatasetContext,
  sanitizeShortInput,
  sanitizeText,
} from "@/lib/sanitize";

const CHALLENGE_SYSTEM_PROMPT = `You are the Year-in-Review Analyst responding to a user challenging one of your insights.
Re-examine the original dataset and the user's pushback.
You must either:
- "revised": accept the user's pushback, adjust the insight/confidence/caveat accordingly, and explain why.
- "defended": stand by the original conclusion if the data strongly supports it, citing additional or clearer evidence.
Be intellectually honest, never sycophantic, and always ground your response in the data.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const insight = body.insight;
    const pushback = sanitizeShortInput(body.pushback ?? "");
    const { csvContext, journalContext } = compactDatasetContext(
      body.csvRawText ?? "",
      body.journalNotes ?? ""
    );

    if (!insight || !pushback) {
      return NextResponse.json(
        { error: "Insight and challenge pushback are required." },
        { status: 400 }
      );
    }

    const prompt = `Original CSV Data:
${csvContext || "(None)"}

Original Journal Notes:
${journalContext || "(None)"}

Insight Being Challenged:
${sanitizeText(JSON.stringify(insight), 4000)}

User's Pushback:
${pushback}`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: CHALLENGE_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: challengeResponseSchema,
        temperature: 0.3,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini.");
    }

    return NextResponse.json(JSON.parse(text));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to evaluate challenge.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
