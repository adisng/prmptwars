// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { ChatSection } from "../ChatSection";

const mockAddChatMessage = vi.fn();

vi.mock("@/context/ReviewContext", () => ({
  useReview: () => ({
    rawData: { csvRows: [], csvRawText: "date,category,description\n2026-04-14,Work,Crunch", journalNotes: "Tough April" },
    analysisResult: {
      summary: "Summary",
      data_coverage_note: "Coverage",
      insights: [],
    },
    conversationHistory: [],
    addChatMessage: mockAddChatMessage,
  }),
}));

describe("ChatSection", () => {
  afterEach(() => {
    cleanup();
    mockAddChatMessage.mockReset();
    vi.restoreAllMocks();
  });

  it("renders suggested question chip and sends it on click", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    const user = userEvent.setup();
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ answer: "April drained you most." }),
    }) as unknown as typeof fetch;

    render(<ChatSection />);
    await user.click(
      screen.getByRole("button", { name: /which months drained me the most/i })
    );

    expect(mockAddChatMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        role: "user",
        content: "Which months drained me the most, and why?",
      })
    );
    expect(mockAddChatMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        role: "assistant",
        content: "April drained you most.",
      })
    );
  });
});
