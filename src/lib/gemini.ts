import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from "@/types/review";

export const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.8-flash-lite";
export const GEMINI_FALLBACK_MODELS = [
  GEMINI_MODEL,
  "gemini-3.8-flash",
  "gemini-2.5-flash",
];

const MODEL_TIMEOUT_MS = 12_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error(`503 Model timeout after ${ms}ms`)),
        ms
      );
    }),
  ]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
const SANDBASE_API_URL =
  process.env.SANDBASE_BASE_URL || "https://api.sandbase.ai/v1/chat/completions";
const SANDBASE_MODEL = process.env.SANDBASE_MODEL || "gpt-4o-mini";

async function callOpenAICompatibleFallback(
  url: string,
  apiKey: string,
  model: string,
  params: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">
): Promise<{ text: string }> {

  const systemInstruction =
    typeof params.config?.systemInstruction === "string"
      ? params.config.systemInstruction
      : "";
  const isJson = params.config?.responseMimeType === "application/json";
  const userContent =
    typeof params.contents === "string"
      ? params.contents
      : JSON.stringify(params.contents);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: params.config?.temperature ?? 0.3,
        ...(isJson ? { response_format: { type: "json_object" } } : {}),
        messages: [
          ...(systemInstruction
            ? [
                {
                  role: "system",
                  content: isJson
                    ? `${systemInstruction}\nWrite in clear, warm, everyday English. Return valid JSON only matching this exact schema: ${JSON.stringify(params.config?.responseSchema ?? {})}`
                    : `${systemInstruction}\nWrite in clear, warm, everyday English.`,
                },
              ]
            : []),
          { role: "user", content: userContent },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Fallback API error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    return { text: data.choices?.[0]?.message?.content ?? "" };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Calls Gemini with automatic fallback across available Flash models on 503/429/404,
 * and falls back to Groq and then Sandbase if configured and Gemini models fail.
 */
export async function generateWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">
) {
  let lastErr: unknown;
  for (const model of GEMINI_FALLBACK_MODELS) {
    try {
      return await withTimeout(
        ai.models.generateContent({ ...params, model }),
        MODEL_TIMEOUT_MS
      );
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("503") ||
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("UNAVAILABLE")
      ) {
        continue;
      }
      throw err;
    }
  }

  if (process.env.GROQ_API_KEY) {
    try {
      return await callOpenAICompatibleFallback(
        GROQ_API_URL,
        process.env.GROQ_API_KEY,
        GROQ_MODEL,
        params
      );
    } catch {
      // Fall through to Sandbase or error
    }
  }
  if (process.env.SANDBASE_API_KEY) {
    try {
      return await callOpenAICompatibleFallback(
        SANDBASE_API_URL,
        process.env.SANDBASE_API_KEY,
        SANDBASE_MODEL,
        params
      );
    } catch {
      // Fall through to friendly error
    }
  }
  throw new Error(
    "The AI service is temporarily busy or unavailable. Please try again in a moment."
  );
}

/**
 * Initializes the server-side Google GenAI client using GEMINI_API_KEY.
 * Throws if the environment variable is missing.
 */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Set it in .env.local or your environment."
    );
  }
  return new GoogleGenAI({ apiKey });
}

export const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "Brief honest executive summary of the year.",
    },
    data_coverage_note: {
      type: Type.STRING,
      description:
        "Explicit note on data density, gaps, or months with thin evidence.",
    },
    insights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ["pattern", "turning_point", "blind_spot"],
          },
          insight: { type: Type.STRING },
          evidence_quote_or_datapoint: { type: Type.STRING },
          confidence_level: {
            type: Type.STRING,
            enum: ["high", "medium", "low"],
          },
          caveat: {
            type: Type.STRING,
            description:
              "Required when confidence_level is low; explains why evidence is thin.",
          },
        },
        required: [
          "id",
          "category",
          "insight",
          "evidence_quote_or_datapoint",
          "confidence_level",
        ],
      },
    },
  },
  required: ["summary", "data_coverage_note", "insights"],
};

export const challengeResponseSchema = {
  type: Type.OBJECT,
  properties: {
    decision: {
      type: Type.STRING,
      enum: ["revised", "defended"],
    },
    updated_insight: { type: Type.STRING },
    updated_evidence: { type: Type.STRING },
    updated_confidence: {
      type: Type.STRING,
      enum: ["high", "medium", "low"],
    },
    caveat: { type: Type.STRING },
    revision_note: {
      type: Type.STRING,
      description:
        "Brief explanation of why the conclusion was revised or defended.",
    },
  },
  required: [
    "decision",
    "updated_insight",
    "updated_evidence",
    "updated_confidence",
    "revision_note",
  ],
};

export const planResponseSchema = {
  type: Type.OBJECT,
  properties: {
    goals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          rationale_pattern: { type: Type.STRING },
          concrete_action: { type: Type.STRING },
          timeframe: { type: Type.STRING },
        },
        required: [
          "id",
          "title",
          "rationale_pattern",
          "concrete_action",
          "timeframe",
        ],
      },
    },
  },
  required: ["goals"],
};

/**
 * Validates that a parsed Gemini JSON payload matches the AnalysisResult shape.
 */
export function validateAnalysisResult(data: unknown): data is AnalysisResult {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (
    typeof obj.summary !== "string" ||
    typeof obj.data_coverage_note !== "string" ||
    !Array.isArray(obj.insights)
  ) {
    return false;
  }

  return obj.insights.every((item) => {
    if (!item || typeof item !== "object") return false;
    const ins = item as Record<string, unknown>;
    return (
      typeof ins.id === "string" &&
      ["pattern", "turning_point", "blind_spot"].includes(
        String(ins.category)
      ) &&
      typeof ins.insight === "string" &&
      typeof ins.evidence_quote_or_datapoint === "string" &&
      ["high", "medium", "low"].includes(String(ins.confidence_level))
    );
  });
}
