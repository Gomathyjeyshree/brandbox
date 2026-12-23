import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { SESSION_COOKIE, decrypt } from "./session";

/** Reads the session cookie and loads the admin. Returns null when signed out. */
export const getCurrentAdmin = cache(async () => {
  const session = await decrypt((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await db.adminUser.findUnique({
    where: { id: session.uid },
    select: { id: true, email: true, name: true, role: true, updatedAt: true },
  });
  return user;
});

/** For pages: redirects to the login screen when there is no valid session. */
export async function requireAdmin() {
  const user = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  return user;
}

/** For pages restricted to the ADMIN role. */
export async function requireRole(role: "ADMIN") {
  const user = await requireAdmin();
  if (user.role !== role) redirect("/admin?denied=1");
  return user;
}

/** For server actions and route handlers: throws instead of redirecting. */
export async function assertAdmin(role?: "ADMIN") {
  const user = await getCurrentAdmin();
  if (!user) throw new Error("Not signed in");
  if (role && user.role !== role) throw new Error("You do not have permission to do that");
  return user;
}
