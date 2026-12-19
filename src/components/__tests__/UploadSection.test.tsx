// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { ReviewProvider } from "@/context/ReviewContext";
import { UploadSection } from "../UploadSection";

const mockUseSession = vi.fn(() => ({
  data: { user: { id: "user-1", role: "user", name: "Test User" } },
  status: "authenticated",
}));

vi.mock("next-auth/react", () => ({
  useSession: () => mockUseSession(),
}));

describe("UploadSection", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("populates CSV and journal fields when TRY SAMPLE DATA is clicked", async () => {
    const user = userEvent.setup();
    render(
      <ReviewProvider>
        <UploadSection onAnalysisComplete={vi.fn()} />
      </ReviewProvider>
    );

    await user.click(screen.getByRole("button", { name: /try sample data/i }));
    const csvBox = screen.getByLabelText(/calendar, expense, or project/i) as HTMLTextAreaElement;
    const journalBox = screen.getByLabelText(/journal \/ retrospective notes/i) as HTMLTextAreaElement;
    expect(csvBox.value).toContain("2026-01-12");
    expect(journalBox.value).toContain("January felt energized");
  });

  it("shows CSV parse error when required columns are missing", async () => {
    const user = userEvent.setup();
    render(
      <ReviewProvider>
        <UploadSection onAnalysisComplete={vi.fn()} />
      </ReviewProvider>
    );

    const csvBox = screen.getByLabelText(/calendar, expense, or project/i);
    await user.type(csvBox, "date,notes\n2026-01-01,hello");
    await user.click(screen.getByRole("button", { name: /run evidence-grounded analysis/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/missing required csv column/i);
  });

  it("hides custom CSV dropzone and shows guest notice in guest mode", () => {
    mockUseSession.mockReturnValueOnce({
      data: { user: { id: "guest-1", role: "guest", name: "Guest" } },
      status: "authenticated",
    });

    render(
      <ReviewProvider>
        <UploadSection onAnalysisComplete={vi.fn()} />
      </ReviewProvider>
    );

    expect(screen.getByText(/guest mode/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/upload csv file/i)).not.toBeInTheDocument();
  });
});
