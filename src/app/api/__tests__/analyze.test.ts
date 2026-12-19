import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockGenerateContent = vi.fn();

const mockRequireSession = vi.fn().mockResolvedValue({
  session: { id: "user-1", role: "user", name: "Test User" },
  response: null,
});

vi.mock("@/lib/auth-guard", () => ({
  requireSession: (...args: unknown[]) => mockRequireSession(...args),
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

  it("returns 403 when a guest submits custom data instead of sample data", async () => {
    mockRequireSession.mockResolvedValueOnce({
      session: { id: "guest-1", role: "guest", name: "Guest" },
      response: null,
    });
    const res = await POST(
      makeReq({
        csvRawText: "date,category,description\n2026-01-01,Work,Custom",
        journalNotes: "My private custom notes",
      })
    );
    expect(res.status).toBe(403);
    expect(mockGenerateContent).not.toHaveBeenCalled();
  });
});
