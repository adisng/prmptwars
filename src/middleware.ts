import { NextRequest, NextResponse } from "next/server";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const MAX_BODY_BYTES = 1_048_576; // 1 MB

const requestLog = new Map<string, number[]>();

/**
 * Applies a lightweight per-IP rate limit (30 req/min) and 1MB body cap
 * to all /api/* routes.
 */
export function middleware(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request body exceeds 1MB limit." },
      { status: 413 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const timestamps = (requestLog.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
