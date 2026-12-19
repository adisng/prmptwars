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

import { POST } from "../plan/route";

function makeReq(body: unknown) {
  return new NextRequest("http://localhost:3000/api/plan", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("POST /api/plan", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("returns 400 when insights array is empty", async () => {
    const res = await POST(makeReq({ insights: [] }));
    expect(res.status).toBe(400);
  });

  it("returns generated goals on valid Gemini output", async () => {
    const goalsPayload = {
      goals: [
        {
          id: "g1",
          title: "Protect Q2 recovery time",
          rationale_pattern: "April sprint crunch",
          concrete_action: "Schedule one no-meeting day each week.",
          timeframe: "Q2",
        },
      ],
    };
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify(goalsPayload),
    });

    const res = await POST(
      makeReq({ insights: [{ id: "i1", insight: "April crunch" }] })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(goalsPayload);
  });

  it("returns 500 safely when Gemini fails", async () => {
    mockGenerateContent.mockRejectedValueOnce(new Error("Upstream failure"));
    const res = await POST(
      makeReq({ insights: [{ id: "i1", insight: "April crunch" }] })
    );
    expect(res.status).toBe(500);
    const data = await res.json();
    expect(data.error).toBeDefined();
  });
});
