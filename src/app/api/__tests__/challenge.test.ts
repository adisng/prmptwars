import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockGenerateContent = vi.fn();

vi.mock("@/lib/auth-guard", () => ({
  requireSession: vi.fn().mockResolvedValue({
    session: { id: "user-1", role: "user", name: "Test User" },
    response: null,
  }),
}));

vi.mock("@/lib/gemini", async () => {
  const actual = await vi.importActual<typeof import("@/lib/gemini")>(
    "@/lib/gemini"
  );
  return {
    ...actual,
    getGeminiClient: () => ({
      models: { generateContent: mockGenerateContent },
    }),
  };
});

import { POST } from "../challenge/route";

function makeReq(body: unknown) {
  return new NextRequest("http://localhost:3000/api/challenge", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/challenge", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("returns revised verdict when Gemini accepts pushback", async () => {
    const payload = {
      decision: "revised",
      updated_insight: "Revised insight",
      updated_evidence: "New evidence",
      updated_confidence: "medium",
      revision_note: "Accepted pushback.",
    };
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify(payload) });

    const res = await POST(
      makeReq({ insight: { id: "i1" }, pushback: "Tracked elsewhere." })
    );
    expect(res.status).toBe(200);
    expect((await res.json()).decision).toBe("revised");
  });

  it("returns defended verdict when Gemini stands by the insight", async () => {
    const payload = {
      decision: "defended",
      updated_insight: "Original insight holds",
      updated_evidence: "Strong CSV evidence",
      updated_confidence: "high",
      revision_note: "Multiple entries confirm this pattern.",
    };
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify(payload) });

    const res = await POST(
      makeReq({ insight: { id: "i1" }, pushback: "I disagree." })
    );
    expect(res.status).toBe(200);
    expect((await res.json()).decision).toBe("defended");
  });
});
