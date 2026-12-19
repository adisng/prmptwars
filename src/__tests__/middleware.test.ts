import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const mockGetToken = vi.fn();

vi.mock("next-auth/jwt", () => ({
  getToken: (...args: unknown[]) => mockGetToken(...args),
}));

import { middleware } from "../middleware";

describe("middleware", () => {
  beforeEach(() => {
    mockGetToken.mockReset();
    mockGetToken.mockResolvedValue({ id: "user-1", role: "user" });
  });

  it("returns 401 when unauthenticated on protected /api routes", async () => {
    mockGetToken.mockResolvedValueOnce(null);
    const req = new NextRequest("http://localhost:3000/api/analyze", {
      method: "POST",
    });
    const res = await middleware(req);
    expect(res.status).toBe(401);
  });

  it("returns 413 when content-length exceeds 1MB", async () => {
    const req = new NextRequest("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "content-length": String(2 * 1024 * 1024) },
    });
    const res = await middleware(req);
    expect(res.status).toBe(413);
  });

  it("enforces 30 requests per minute per user", async () => {
    mockGetToken.mockResolvedValue({ id: "user-rate-test", role: "user" });
    for (let i = 0; i < 30; i++) {
      const req = new NextRequest("http://localhost:3000/api/chat", {
        method: "POST",
      });
      expect((await middleware(req)).status).toBe(200);
    }
    const blocked = await middleware(
      new NextRequest("http://localhost:3000/api/chat", { method: "POST" })
    );
    expect(blocked.status).toBe(429);
  });
});
