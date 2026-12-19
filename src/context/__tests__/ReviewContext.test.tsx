// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { ReviewProvider, useReview } from "../ReviewContext";

function Harness() {
  const {
    privacyFlags,
    togglePrivacy,
    conversationHistory,
    addChatMessage,
    resetAll,
  } = useReview();
  return (
    <div>
      <span data-testid="priv">{String(Boolean(privacyFlags["i1"]))}</span>
      <span data-testid="msgs">{conversationHistory.length}</span>
      <button type="button" onClick={() => togglePrivacy("i1")}>
        Toggle
      </button>
      <button
        type="button"
        onClick={() =>
          addChatMessage({
            id: "m1",
            role: "user",
            content: "Hello",
            timestamp: 1,
          })
        }
      >
        Add
      </button>
      <button type="button" onClick={resetAll}>
        Reset
      </button>
    </div>
  );
}

describe("ReviewContext", () => {
  afterEach(() => {
    cleanup();
  });

  it("toggles privacy flags, adds messages, and resets cleanly", async () => {
    const user = userEvent.setup();
    render(
      <ReviewProvider>
        <Harness />
      </ReviewProvider>
    );

    expect(screen.getByTestId("priv")).toHaveTextContent("false");
    expect(screen.getByTestId("msgs")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: "Toggle" }));
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByTestId("priv")).toHaveTextContent("true");
    expect(screen.getByTestId("msgs")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByTestId("priv")).toHaveTextContent("false");
    expect(screen.getByTestId("msgs")).toHaveTextContent("0");
  });
});
