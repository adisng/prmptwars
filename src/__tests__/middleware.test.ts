import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";

describe("middleware", () => {
  it("returns 413 when content-length exceeds 1MB", () => {
    const req = new NextRequest("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "content-length": String(2 * 1024 * 1024) },
    });
    const res = middleware(req);
    expect(res.status).toBe(413);
  });

  it("enforces 30 requests per minute per IP", () => {
    const ip = "203.0.113.99";
    for (let i = 0; i < 30; i++) {
      const req = new NextRequest("http://localhost:3000/api/chat", {
        method: "POST",
        headers: { "x-forwarded-for": ip },
      });
      expect(middleware(req).status).toBe(200);
    }
    const blocked = middleware(
      new NextRequest("http://localhost:3000/api/chat", {
        method: "POST",
        headers: { "x-forwarded-for": ip },
      })
    );
    expect(blocked.status).toBe(429);
  });
});
