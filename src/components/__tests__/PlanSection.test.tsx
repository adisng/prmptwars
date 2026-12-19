// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { PlanSection } from "../PlanSection";

vi.mock("@/context/ReviewContext", () => ({
  useReview: () => ({
    analysisResult: {
      summary: "Summary",
      data_coverage_note: "Coverage",
      insights: [
        {
          id: "p1",
          category: "pattern",
          insight: "Q2 sprint crunch",
          evidence_quote_or_datapoint: "2026-04-14",
          confidence_level: "high",
        },
      ],
    },
    finalPlan: [
      {
        id: "g1",
        title: "Cap sprint hours",
        rationale_pattern: "Q2 sprint crunch",
        concrete_action: "Limit late-night deploys to 1 per month.",
        timeframe: "Q1 2027",
      },
    ],
    setFinalPlan: vi.fn(),
  }),
}));

describe("PlanSection", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders numbered goal card with Based on rationale", () => {
    render(<PlanSection />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("Cap sprint hours")).toBeInTheDocument();
    expect(screen.getByText(/Based on:/i)).toBeInTheDocument();
    expect(screen.getByText("Q2 sprint crunch")).toBeInTheDocument();
  });
});
