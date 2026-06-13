import { evlogMiddleware } from "evlog/next";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const evlogHandler = evlogMiddleware();

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/")) {
    await evlogHandler(req);
  }

  const hostname = req.headers.get("host") ?? "";
  const slug = extractSlug(hostname);

  if (!slug) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-customer-slug", slug);
  requestHeaders.set("x-pathname", pathname);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

function extractSlug(hostname: string): string | null {
  const host = hostname.split(":")[0];

  if (!host) {
    return null;
  }

  if (host === "localhost") {
    return null;
  }

  const parts = host.split(".");
  if (parts.at(-1) === "localhost") {
    if (parts.length < 2) {
      return null;
    }
    return parts[0] ?? null;
  }

  if (parts.length <= 2) {
    return null;
  }

  return parts[0] ?? null;
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
