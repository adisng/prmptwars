// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { LoginScreen } from "../LoginScreen";

const mockSignIn = vi.fn();

vi.mock("next-auth/react", () => ({
  signIn: (...args: unknown[]) => mockSignIn(...args),
}));

describe("LoginScreen", () => {
  afterEach(() => {
    cleanup();
    mockSignIn.mockReset();
  });

  it("renders Google and Guest sign-in buttons and privacy notice", () => {
    render(<LoginScreen />);
    expect(
      screen.getByText(/we store nothing about your year/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /continue with google/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /try as guest/i })
    ).toBeInTheDocument();
  });

  it("triggers guest sign-in on click", async () => {
    const user = userEvent.setup();
    render(<LoginScreen />);
    await user.click(screen.getByRole("button", { name: /try as guest/i }));
    expect(mockSignIn).toHaveBeenCalledWith("guest", { callbackUrl: "/" });
  });
});
