// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { AnalysisLoader } from "../AnalysisLoader";

describe("AnalysisLoader", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders status message and WORKING badge", () => {
    render(<AnalysisLoader messages={["CHECKING DATA..."]} showSkeletonCards />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("CHECKING DATA...")).toBeInTheDocument();
    expect(screen.getByText("WORKING")).toBeInTheDocument();
  });
});
