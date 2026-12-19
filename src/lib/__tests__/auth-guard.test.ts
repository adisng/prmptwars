import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetServerSession = vi.fn();

vi.mock("next-auth", () => ({
  getServerSession: (...args: unknown[]) => mockGetServerSession(...args),
}));

import { requireSession } from "../auth-guard";

describe("requireSession", () => {
  beforeEach(() => {
    mockGetServerSession.mockReset();
  });

  it("returns 401 Response when unauthenticated", async () => {
    mockGetServerSession.mockResolvedValueOnce(null);
    const res = await requireSession();
    expect(res.session).toBeNull();
    expect(res.response?.status).toBe(401);
  });

  it("returns user session shape when signed in", async () => {
    mockGetServerSession.mockResolvedValueOnce({
      user: { id: "u-1", role: "user", name: "Ada", email: "ada@example.com" },
    });
    const res = await requireSession();
    expect(res.response).toBeNull();
    expect(res.session).toEqual({
      id: "u-1",
      role: "user",
      name: "Ada",
      email: "ada@example.com",
      image: undefined,
    });
  });

  it("returns guest role when signed in as guest", async () => {
    mockGetServerSession.mockResolvedValueOnce({
      user: { id: "guest-123", role: "guest", name: "Guest" },
    });
    const res = await requireSession();
    expect(res.response).toBeNull();
    expect(res.session?.role).toBe("guest");
  });
});
