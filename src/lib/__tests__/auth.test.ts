import { describe, it, expect } from "vitest";
import { authOptions } from "../auth";

describe("authOptions redirect callback", () => {
  const redirect = authOptions.callbacks?.redirect!;
  const baseUrl = "https://prmptwars.vercel.app";

  it("allows relative same-origin paths", async () => {
    const out = await redirect({ url: "/dashboard", baseUrl });
    expect(out).toBe(`${baseUrl}/dashboard`);
  });

  it("allows same-origin absolute URLs", async () => {
    const out = await redirect({ url: `${baseUrl}/analysis`, baseUrl });
    expect(out).toBe(`${baseUrl}/analysis`);
  });

  it("rejects external open-redirect URLs", async () => {
    const out = await redirect({ url: "https://evil.example.com/phish", baseUrl });
    expect(out).toBe(baseUrl);
  });

  it("assigns role based on provider in jwt callback and propagates to session", async () => {
    const jwtCb = authOptions.callbacks?.jwt!;
    const sessionCb = authOptions.callbacks?.session!;

    const googleToken = await jwtCb({
      token: {},
      user: { id: "u-google" },
      account: { provider: "google", type: "oauth", providerAccountId: "1" },
    });
    expect(googleToken.role).toBe("user");

    const guestToken = await jwtCb({
      token: {},
      user: { id: "guest-1" },
      account: { provider: "guest", type: "credentials", providerAccountId: "g" },
    });
    expect(guestToken.role).toBe("guest");

    const session = await sessionCb({
      session: { user: { id: "", role: "guest" }, expires: "" },
      token: googleToken,
      user: { id: "u-google", email: "ada@example.com", emailVerified: null },
      newSession: undefined,
      trigger: "update",
    });
    expect((session.user as { id?: string; role?: string }).id).toBe("u-google");
    expect((session.user as { id?: string; role?: string }).role).toBe("user");
  });
});
