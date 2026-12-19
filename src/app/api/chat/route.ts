import { NextRequest, NextResponse } from "next/server";
import { generateWithFallback, getGeminiClient } from "@/lib/gemini";
import { sanitizeShortInput } from "@/lib/sanitize";
import {
  allocateContextBudget,
  getCachedDatasetDigest,
  hashDataset,
  trimHistoryToBudget,
} from "@/lib/contextBudget";
import { ChatRequestSchema } from "@/lib/schemas";
import { requireSession } from "@/lib/auth-guard";

const CHAT_SYSTEM_PROMPT = `You are the Year-in-Review Analyst answering follow-up questions about the user's year.
Ground every answer in specific evidence (dates, categories, quotes) from the provided dataset and prior analysis.
If the dataset does not contain enough evidence to answer a question, explicitly say so rather than guessing.
Keep responses concise, structured, and direct.`;

/**
 * POST /api/chat — Answers follow-up questions grounded in the budgeted dataset
 * context, cached digest, prior analysis, and dynamically trimmed chat history.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await requireSession();
    if (auth.response) return auth.response;

    const rawBody = await req.json();
    const parsedBody = ChatRequestSchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        { error: parsedBody.error.issues[0]?.message || "Invalid chat request." },
        { status: 400 }
      );
    }
    const body = parsedBody.data;
    const question = sanitizeShortInput(body.question);
    const { csvContext, journalContext, remainingHistoryChars } =
      allocateContextBudget(body.csvRawText ?? "", body.journalNotes ?? "");
    const cachedDigest = getCachedDatasetDigest(
      hashDataset(body.csvRawText ?? "", body.journalNotes ?? "")
    );
    const analysisResult = body.analysisResult ?? null;
    const rawHistory = Array.isArray(body.conversationHistory)
      ? body.conversationHistory
      : [];
    const history = trimHistoryToBudget(rawHistory, remainingHistoryChars);

    if (!question) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    const formattedHistory = history
      .map(
        (m: { role?: string; content?: string }) =>
          `${m.role === "user" ? "User" : "Analyst"}: ${sanitizeShortInput(m.content ?? "")}`
      )
      .join("\n");

    const prompt = `${cachedDigest ? `Dataset Digest:\n${cachedDigest}\n\n` : ""}Original CSV Data:
${csvContext || "(None)"}

Original Journal Notes:
${journalContext || "(None)"}

Prior Analysis JSON:
${JSON.stringify(analysisResult)}

Conversation History:
${formattedHistory || "(None)"}

New Question:
${question}`;

    const ai = getGeminiClient();
    const response = await generateWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: CHAT_SYSTEM_PROMPT,
        temperature: 0.3,
      },
    });

    return NextResponse.json({
      answer: response.text ?? "I could not generate an answer.",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to process question.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
