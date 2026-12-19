import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { GoogleGenAI } from "@google/genai";
import { generateWithFallback } from "../gemini";

describe("generateWithFallback", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("returns response from the first succeeding model", async () => {
    const generateContent = vi.fn().mockResolvedValueOnce({ text: "Hello!" });
    const ai = { models: { generateContent } } as unknown as GoogleGenAI;

    const res = await generateWithFallback(ai, { contents: "Hi" });
    expect(res.text).toBe("Hello!");
    expect(generateContent).toHaveBeenCalledTimes(1);
  });

  it("falls back to the next Gemini model on 503 UNAVAILABLE", async () => {
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(new Error("503 UNAVAILABLE"))
      .mockResolvedValueOnce({ text: "Recovered!" });
    const ai = { models: { generateContent } } as unknown as GoogleGenAI;

    const res = await generateWithFallback(ai, { contents: "Hi" });
    expect(res.text).toBe("Recovered!");
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it("falls back to Groq when all Gemini models fail and GROQ_API_KEY is set", async () => {
    process.env.GROQ_API_KEY = "test-groq-key";
    const generateContent = vi.fn().mockRejectedValue(new Error("503 high demand"));
    const ai = { models: { generateContent } } as unknown as GoogleGenAI;

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "From Groq fallback" } }],
      }),
    }) as unknown as typeof fetch;

    const res = await generateWithFallback(ai, { contents: "Hi" });
    expect(res.text).toBe("From Groq fallback");
  });

  it("throws a user-friendly error when all providers fail", async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.SANDBASE_API_KEY;
    const generateContent = vi.fn().mockRejectedValue(new Error("503 down"));
    const ai = { models: { generateContent } } as unknown as GoogleGenAI;

    await expect(generateWithFallback(ai, { contents: "Hi" })).rejects.toThrow(
      /temporarily busy or unavailable/i
    );
  });
});
