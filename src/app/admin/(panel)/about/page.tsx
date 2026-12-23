import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { AboutForm } from "./AboutForm";

export const metadata: Metadata = { title: "About page" };

export default async function AboutEditor() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const about = await db.aboutContent.findUnique({ where: { id: 1 } });
  return (
    <>
      <PageTitle title="About page" description="Company introduction, images, highlights and your working process." />
      <AboutForm about={about} />
    </>
  );
}
