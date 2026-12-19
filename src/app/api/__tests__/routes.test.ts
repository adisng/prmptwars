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
      models: {
        generateContent: mockGenerateContent,
      },
    }),
  };
});

import { POST as analyzePost } from "../analyze/route";
import { POST as chatPost } from "../chat/route";
import { POST as challengePost } from "../challenge/route";
import { POST as planPost } from "../plan/route";
import { POST as storyPost } from "../story/route";

function makeReq(path: string, body: unknown) {
  return new NextRequest(`http://localhost:3000${path}`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
}

describe("API routes", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("/api/analyze returns 400 when no data is provided", async () => {
    const res = await analyzePost(makeReq("/api/analyze", {}));
    expect(res.status).toBe(400);
  });

  it("/api/analyze returns validated structured analysis on valid Gemini output", async () => {
    const payload = {
      summary: "Strong year with Q2 crunch.",
      data_coverage_note: "March had 1 entry.",
      insights: [
        {
          id: "i1",
          category: "pattern",
          insight: "Workload peaked in April.",
          evidence_quote_or_datapoint: "2026-04-14 (12h)",
          confidence_level: "high",
        },
      ],
    };
    mockGenerateContent.mockResolvedValueOnce({ text: JSON.stringify(payload) });

    const res = await analyzePost(
      makeReq("/api/analyze", { csvRawText: "date,category,description\n2026-04-14,Work,Crunch" })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(payload);
  });

  it("/api/chat returns 400 when question is missing", async () => {
    const res = await chatPost(makeReq("/api/chat", {}));
    expect(res.status).toBe(400);
  });

  it("/api/chat returns grounded answer", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "April drained you most." });
    const res = await chatPost(
      makeReq("/api/chat", { question: "Which month drained me most?" })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ answer: "April drained you most." });
  });

  it("/api/challenge returns 400 when insight or pushback is missing", async () => {
    const res = await challengePost(makeReq("/api/challenge", { pushback: "No" }));
    expect(res.status).toBe(400);
  });

  it("/api/challenge returns revised decision", async () => {
    const challengePayload = {
      decision: "revised",
      updated_insight: "Revised insight",
      updated_evidence: "New evidence",
      updated_confidence: "medium",
      revision_note: "Accepted pushback.",
    };
    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify(challengePayload),
    });

    const res = await challengePost(
      makeReq("/api/challenge", {
        insight: { id: "i1", insight: "Old" },
        pushback: "I tracked March elsewhere.",
      })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(challengePayload);
  });

  it("/api/plan returns 400 when insights list is empty", async () => {
    const res = await planPost(makeReq("/api/plan", { insights: [] }));
    expect(res.status).toBe(400);
  });

  it("/api/story returns 400 when all insights are marked private", async () => {
    const res = await storyPost(makeReq("/api/story", { publicInsights: [] }));
    expect(res.status).toBe(400);
  });

  it("/api/story returns narrative for public insights", async () => {
    mockGenerateContent.mockResolvedValueOnce({ text: "This year was transformative." });
    const res = await storyPost(
      makeReq("/api/story", { publicInsights: [{ id: "i1", insight: "Grew a lot" }] })
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ story: "This year was transformative." });
  });
});
