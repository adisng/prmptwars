import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_USER = 30;
const RATE_LIMIT_MAX_GUEST = 15;
const MAX_BODY_BYTES = 1_048_576; // 1 MB

const requestLog = new Map<string, number[]>();

/**
 * Enforces 1MB body cap, JWT session auth on protected /api/* routes,
 * and per-user / per-guest / per-IP rate limiting.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/auth") || pathname === "/api/health") {
    return NextResponse.next();
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request body exceeds 1MB limit." },
      { status: 413 }
    );
  }

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  });

  if (!token?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const rateKey =
    typeof token.id === "string"
      ? token.id
      : req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const maxRequests =
    token.role === "guest" ? RATE_LIMIT_MAX_GUEST : RATE_LIMIT_MAX_USER;

  const now = Date.now();
  const timestamps = (requestLog.get(rateKey) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (timestamps.length >= maxRequests) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  timestamps.push(now);
  requestLog.set(rateKey, timestamps);
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
