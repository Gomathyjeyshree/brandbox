"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { userSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm } from "./helpers";

export async function createUser(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin("ADMIN");
    const p = parseForm(userSchema, fd);
    if (!p.ok) return p.state;
    const email = p.data.email.toLowerCase();
    if (await db.adminUser.findUnique({ where: { email } })) return { ok: false, errors: { email: "An account with this email already exists" } };
    await db.adminUser.create({ data: { name: p.data.name, email, role: p.data.role, passwordHash: await bcrypt.hash(p.data.password, 12) } });
    revalidatePath("/admin/users");
    return { ok: true, message: `Account created for ${email}.` };
  });
}

export async function setUserRole(id: string, role: "ADMIN" | "EDITOR") {
  const me = await assertAdmin("ADMIN");
  if (id === me.id) throw new Error("You cannot change your own role");
  await db.adminUser.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}

export async function deleteUser(id: string) {
  const me = await assertAdmin("ADMIN");
  if (id === me.id) throw new Error("You cannot delete your own account");
  await db.adminUser.delete({ where: { id } });
  revalidatePath("/admin/users");
}
