// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { BrutalButton } from "../ui/BrutalButton";

describe("BrutalButton", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders children and handles click", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<BrutalButton onClick={onClick}>TRY SAMPLE DATA →</BrutalButton>);

    const btn = screen.getByRole("button", { name: /try sample data/i });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disables and shows WORKING... when working prop is true", () => {
    render(<BrutalButton working>RUN</BrutalButton>);
    const btn = screen.getByRole("button", { name: /working/i });
    expect(btn).toBeDisabled();
  });
});
