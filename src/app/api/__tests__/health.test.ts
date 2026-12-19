import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockRequireSession = vi.fn();
const mockGenerateWithFallback = vi.fn();

vi.mock("@/lib/auth-guard", () => ({
  requireSession: (...args: unknown[]) => mockRequireSession(...args),
}));

vi.mock("@/lib/gemini", () => ({
  getGeminiClient: () => ({}),
  generateWithFallback: (...args: unknown[]) =>
    mockGenerateWithFallback(...args),
}));

import { GET } from "../health/route";

describe("GET /api/health", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    mockRequireSession.mockReset();
    mockGenerateWithFallback.mockReset();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("returns 500 when no AI API keys are configured", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
    delete process.env.SANDBASE_API_KEY;

    const res = await GET();
    expect(res.status).toBe(500);
    expect(mockGenerateWithFallback).not.toHaveBeenCalled();
  });

  it("skips live AI call when unauthenticated", async () => {
    process.env.GEMINI_API_KEY = "test-key";
    mockRequireSession.mockResolvedValueOnce({
      session: null,
      response: new Response("Unauthorized", { status: 401 }),
    });

    const res = await GET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.liveCheck).toBe(false);
    expect(mockGenerateWithFallback).not.toHaveBeenCalled();
  });

  it("runs live check when authenticated", async () => {
    process.env.GEMINI_API_KEY = "test-key";
    mockRequireSession.mockResolvedValueOnce({
      session: { id: "u1", role: "user" },
      response: null,
    });
    mockGenerateWithFallback.mockResolvedValueOnce({ text: "OK" });

    const res = await GET();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.liveCheck).toBe(true);
    expect(data.reply).toBe("OK");
  });
});
