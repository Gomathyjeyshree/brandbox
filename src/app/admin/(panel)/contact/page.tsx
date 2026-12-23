import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Contact & social" };

export default async function ContactEditor() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const s = await db.siteSettings.findUnique({ where: { id: 1 }, include: { socialLinks: { orderBy: { order: "asc" } } } });
  return (
    <>
      <PageTitle title="Contact & social" description="Shown in the header, footer, contact page and call-to-action buttons across the site." />
      <SettingsForm s={s} />
    </>
  );
}
