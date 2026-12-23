import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/dal";
import { PageTitle } from "@/components/admin/PageTitle";
import { AccountForms } from "./AccountForms";

export const metadata: Metadata = { title: "Account" };

export default async function SettingsPage() {
  const me = await requireAdmin();
  return (
    <>
      <PageTitle title="Account" description={`Signed in as ${me.email} (${me.role === "ADMIN" ? "Admin" : "Editor"}).`} />
      <AccountForms name={me.name} email={me.email} />
    </>
  );
}
