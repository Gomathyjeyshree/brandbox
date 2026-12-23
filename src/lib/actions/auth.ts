"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/auth/session";
import { assertAdmin } from "@/lib/auth/dal";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema, passwordSchema, profileSchema, type ActionState } from "@/lib/validation";
import { fail, guard, parseForm } from "./helpers";

// Compared when the email is unknown, so response timing does not reveal which accounts exist.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hash(crypto.randomUUID(), 12));

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  const p = parseForm(loginSchema, fd);
  if (!p.ok) return fail("Enter your email and password.");
  const email = p.data.email.toLowerCase();
  const ip = await clientIp();
  const a = rateLimit(`login:ip:${ip}`, 20, 15 * 60_000);
  const b = rateLimit(`login:email:${email}`, 5, 15 * 60_000);
  if (!a.ok || !b.ok) return fail(`Too many attempts. Try again in ${Math.ceil(Math.max(a.retryAfter, b.retryAfter) / 60)} minutes.`);

  const user = await db.adminUser.findUnique({ where: { email } });
  const valid = await bcrypt.compare(p.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) return fail("Incorrect email or password.");

  await db.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession({ uid: user.id, role: user.role, v: 0 });
  const next = String(fd.get("next") || "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await deleteSession();
  redirect("/admin/login");
}

export async function changePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const me = await assertAdmin();
    const p = parseForm(passwordSchema, fd);
    if (!p.ok) return p.state;
    const user = await db.adminUser.findUniqueOrThrow({ where: { id: me.id } });
    if (!(await bcrypt.compare(p.data.current, user.passwordHash))) return { ok: false, errors: { current: "Current password is incorrect" } };
    await db.adminUser.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(p.data.next, 12) } });
    return { ok: true, message: "Password updated." };
  });
}

export async function updateProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const me = await assertAdmin();
    const p = parseForm(profileSchema, fd);
    if (!p.ok) return p.state;
    const email = p.data.email.toLowerCase();
    const clash = await db.adminUser.findFirst({ where: { email, NOT: { id: me.id } } });
    if (clash) return { ok: false, errors: { email: "Another account uses this email" } };
    await db.adminUser.update({ where: { id: me.id }, data: { name: p.data.name, email } });
    return { ok: true, message: "Profile saved." };
  });
}
