import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { UsersManager } from "./UsersManager";

export const metadata: Metadata = { title: "Users & roles" };

export default async function UsersPage() {
  const me = await requireRole("ADMIN");
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, role: true, lastLoginAt: true } });
  return (
    <>
      <PageTitle title="Users & roles" description="Admins can manage everything, including users. Editors can manage content and enquiries." />
      <UsersManager meId={me.id} users={users.map((u) => ({ ...u, lastLoginAt: u.lastLoginAt?.toISOString() ?? null }))} />
    </>
  );
}
