import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_ORIGINS = (
  process.env.CORS_ALLOWED_ORIGINS ||
  `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"},http://localhost:3000`
)
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const origin = request.headers.get("origin");
  const allowOrigin =
    origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0] || "http://localhost:3000";
  res.headers.set("Access-Control-Allow-Origin", allowOrigin);
  res.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.headers.set("Access-Control-Allow-Credentials", "true");
  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: res.headers });
  }
  return res;
}

export const config = {
  matcher: "/api/:path*",
};
