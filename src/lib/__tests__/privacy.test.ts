import { describe, it, expect } from "vitest";
import { partitionInsightsByPrivacy } from "../privacy";
import type { InsightItem } from "@/types/review";

const SAMPLE_INSIGHTS: InsightItem[] = [
  {
    id: "pub-1",
    category: "pattern",
    insight: "Public insight about work pacing",
    evidence_quote_or_datapoint: "2026-01-12",
    confidence_level: "high",
  },
  {
    id: "priv-1",
    category: "blind_spot",
    insight: "Private personal health note",
    evidence_quote_or_datapoint: "2026-04-28",
    confidence_level: "medium",
  },
];

describe("partitionInsightsByPrivacy", () => {
  it("excludes flagged private insights from publicInsights", () => {
    const { publicInsights, privateInsights } = partitionInsightsByPrivacy(
      SAMPLE_INSIGHTS,
      { "priv-1": true }
    );
    expect(publicInsights.map((i) => i.id)).toEqual(["pub-1"]);
    expect(privateInsights.map((i) => i.id)).toEqual(["priv-1"]);
  });

  it("includes all insights when none are marked private", () => {
    const { publicInsights, privateInsights } = partitionInsightsByPrivacy(
      SAMPLE_INSIGHTS,
      {}
    );
    expect(publicInsights).toHaveLength(2);
    expect(privateInsights).toHaveLength(0);
  });
});
