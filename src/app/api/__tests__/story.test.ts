import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { partitionInsightsByPrivacy } from "@/lib/privacy";
import type { InsightItem } from "@/types/review";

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

import { POST } from "../story/route";

describe("POST /api/story", () => {
  beforeEach(() => {
    mockGenerateContent.mockReset();
  });

  it("never includes private insight text in the prompt sent to Gemini", async () => {
    const insights: InsightItem[] = [
      {
        id: "pub-1",
        category: "pattern",
        insight: "Consistent Q3 delivery",
        evidence_quote_or_datapoint: "2026-09-15",
        confidence_level: "high",
      },
      {
        id: "priv-1",
        category: "blind_spot",
        insight: "TOP_SECRET_PRIVATE_MEDICAL_NOTE",
        evidence_quote_or_datapoint: "2026-04-28",
        confidence_level: "high",
      },
    ];

    const { publicInsights } = partitionInsightsByPrivacy(insights, {
      "priv-1": true,
    });
    mockGenerateContent.mockResolvedValueOnce({ text: "A warm public story." });

    const req = new NextRequest("http://localhost:3000/api/story", {
      method: "POST",
      body: JSON.stringify({ publicInsights }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(200);

    const calledArgs = mockGenerateContent.mock.calls[0][0];
    expect(calledArgs.contents).toContain("Consistent Q3 delivery");
    expect(calledArgs.contents).not.toContain("TOP_SECRET_PRIVATE_MEDICAL_NOTE");
  });
});
