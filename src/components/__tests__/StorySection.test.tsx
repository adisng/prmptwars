// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { StorySection } from "../StorySection";

vi.mock("@/context/ReviewContext", () => ({
  useReview: () => ({
    analysisResult: {
      summary: "Summary",
      data_coverage_note: "Coverage",
      insights: [
        {
          id: "pub-1",
          category: "pattern",
          insight: "Public work insight",
          evidence_quote_or_datapoint: "2026-01-12",
          confidence_level: "high",
        },
        {
          id: "priv-1",
          category: "blind_spot",
          insight: "Private health insight",
          evidence_quote_or_datapoint: "2026-04-28",
          confidence_level: "medium",
        },
      ],
    },
    privacyFlags: { "priv-1": true },
    shareableStory: "This year was great.",
    setShareableStory: vi.fn(),
  }),
}));

describe("StorySection", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows redacted items and privacy exclusion banner above story", () => {
    render(<StorySection />);
    expect(screen.getByText(/REDACTED FROM STORY \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText("Private health insight")).toHaveClass("line-through");
    expect(
      screen.getByText(/THIS STORY EXCLUDES 1 ITEM YOU MARKED PRIVATE/i)
    ).toBeInTheDocument();
  });
});
