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

import { POST } from "../analyze/route";

function makeReq(body: unknown) {
  return new NextRequest("http://localhost:3000/api/analyze", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("returns 400 when neither CSV nor journal notes are provided", async () => {
    const res = await POST(makeReq({}));
    expect(res.status).toBe(400);
  });

  it("returns 500 when Gemini returns malformed JSON", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "{not valid json" });
    const res = await POST(makeReq({ journalNotes: "Great year overall." }));
    expect(res.status).toBe(500);
  });

  it("returns 500 when Gemini response is missing evidence or confidence_level", async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({
        summary: "Good year",
        data_coverage_note: "Full coverage",
        insights: [{ id: "i1", category: "pattern", insight: "No evidence" }],
      }),
    });
    const res = await POST(makeReq({ journalNotes: "Some notes." }));
    expect(res.status).toBe(500);
  });
});
