// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { LoadingScreen } from "../LoadingScreen";

describe("LoadingScreen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it("renders boot title and dismisses after minimum duration", () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(<LoadingScreen />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText(/YEAR \//i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2300);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("respects prefers-reduced-motion and dismisses quickly", () => {
    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    render(<LoadingScreen />);
    expect(screen.getByText("LOADING...")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
