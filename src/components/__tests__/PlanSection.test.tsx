// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { PlanSection } from "../PlanSection";

const mockSetFinalPlan = vi.fn();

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
    setFinalPlan: mockSetFinalPlan,
  }),
}));

describe("PlanSection", () => {
  afterEach(() => {
    cleanup();
    mockSetFinalPlan.mockReset();
    vi.restoreAllMocks();
  });

  it("renders numbered goal card with Based on rationale", () => {
    render(<PlanSection />);
    expect(screen.getByText("01")).toBeInTheDocument();
    expect(screen.getByText("Cap sprint hours")).toBeInTheDocument();
    expect(screen.getByText(/Based on:/i)).toBeInTheDocument();
    expect(screen.getByText("Q2 sprint crunch")).toBeInTheDocument();
  });

  it("generates a plan when button is clicked", async () => {
    const user = userEvent.setup();
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        goals: [
          {
            id: "g2",
            title: "Protect weekends",
            rationale_pattern: "Q2 sprint crunch",
            concrete_action: "Keep Saturdays offline.",
            timeframe: "Ongoing",
          },
        ],
      }),
    }) as unknown as typeof fetch;

    render(<PlanSection />);
    await user.click(screen.getByRole("button", { name: /generate my plan/i }));

    expect(mockSetFinalPlan).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ id: "g2", title: "Protect weekends" }),
      ])
    );
  });

  it("renders an error alert when plan generation fails", async () => {
    const user = userEvent.setup();
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Service unavailable" }),
    }) as unknown as typeof fetch;

    render(<PlanSection />);
    await user.click(screen.getByRole("button", { name: /generate my plan/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /service unavailable/i
    );
  });
});
