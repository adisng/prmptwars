// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { InsightCard } from "../InsightCard";
import type { InsightItem } from "@/types/review";

const LOW_CONF_INSIGHT: InsightItem = {
  id: "ins-low",
  category: "blind_spot",
  insight: "March activity appears sparse",
  evidence_quote_or_datapoint: "Only 1 entry on 2026-03-04",
  confidence_level: "low",
  caveat: "Based on only 1 data point in March, this pattern is tentative.",
};

describe("InsightCard", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders caveat text for low-confidence insights", () => {
    render(
      <InsightCard
        item={LOW_CONF_INSIGHT}
        isPrivate={false}
        onTogglePrivacy={vi.fn()}
        onChallenge={vi.fn()}
      />
    );
    expect(
      screen.getByText(/Based on only 1 data point in March/i)
    ).toBeInTheDocument();
  });

  it("applies line-through styling and hidden badge when marked private", () => {
    render(
      <InsightCard
        item={LOW_CONF_INSIGHT}
        isPrivate={true}
        onTogglePrivacy={vi.fn()}
        onChallenge={vi.fn()}
      />
    );
    const insightText = screen.getByText("March activity appears sparse");
    expect(insightText).toHaveClass("line-through");
    expect(screen.getByText("Hidden from story")).toBeInTheDocument();
  });

  it("opens challenge dialog and calls onChallenge on submit", async () => {
    const user = userEvent.setup();
    const onChallenge = vi.fn().mockResolvedValue(undefined);
    render(
      <InsightCard
        item={LOW_CONF_INSIGHT}
        isPrivate={false}
        onTogglePrivacy={vi.fn()}
        onChallenge={onChallenge}
      />
    );

    await user.click(screen.getByRole("button", { name: /challenge this/i }));
    await user.type(
      screen.getByLabelText(/why do you disagree/i),
      "I tracked March in another tool."
    );
    await user.click(screen.getByRole("button", { name: /submit challenge/i }));

    expect(onChallenge).toHaveBeenCalledWith(
      LOW_CONF_INSIGHT,
      "I tracked March in another tool."
    );
  });
});
