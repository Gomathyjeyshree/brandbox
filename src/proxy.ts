import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { beforeLaunch, countdownPage } from "@/lib/launch";

/**
 * Before the launch, public pages show the countdown (lib/launch.ts).
 * First gate for the admin area: without a validly signed, unexpired session cookie, go to the login page.
 * Full authorisation (user still exists, role) is repeated in src/lib/auth/dal.ts on every page and action.
 */
export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!/^\/admin(\/|$)/.test(pathname)) {
    if (!beforeLaunch([req.headers.get("host"), req.headers.get("x-forwarded-host")])) return NextResponse.next();
    // Never stored, so the site shows at once when it opens
    return new NextResponse(countdownPage(), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store, max-age=0" } });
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

export const config = { matcher: ["/admin/:path*", "/((?!_next/|api/|.*\\..*).*)"] };
