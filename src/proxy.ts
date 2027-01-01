import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { countdownResponse, launchTime } from "@/lib/launch";

/**
 * Public pages: until launch, visitors get the countdown. Signed-in admins see the real site, to check it beforehand.
 *
 * Admin: first gate for the admin area: without a validly signed, unexpired session cookie, go to the login page.
 * Full authorisation (user still exists, role) is repeated in src/lib/auth/dal.ts on every page and action.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname !== "/admin" && !pathname.startsWith("/admin/")) {
    const launchAt = launchTime();
    if (Date.now() >= launchAt) return NextResponse.next();
    if (!(await validToken(req.cookies.get("bb_session")?.value))) return countdownResponse(launchAt);
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "private, no-store"); // keep the preview out of shared caches
    res.headers.set("CDN-Cache-Control", "no-store");
    return res;
  }
  if (pathname === "/admin/login") return NextResponse.next();
  if (!(await validToken(req.cookies.get("bb_session")?.value))) {
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("next", pathname + search);
    const res = NextResponse.redirect(url);
    if (req.cookies.has("bb_session")) res.cookies.delete("bb_session");
    return res;
  }
  return NextResponse.next();
}

async function validToken(token: string | undefined) {
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret || secret.length < 32) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export const config = {
  matcher: [
    "/admin/:path*",
    // Every page, but not APIs, build assets, uploads or files with an extension (images, video, robots.txt, sitemap.xml).
    "/((?!api/|_next/|media/|admin|.*\\.[^/]+$).*)",
  ],
};
