import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { resolveSeo } from "@/lib/seo";
import { PageTitle } from "@/components/admin/PageTitle";
import { SeoForm } from "./SeoForm";

export const metadata: Metadata = { title: "SEO" };

export default async function SeoEditor() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const row = await db.seoSettings.findUnique({ where: { id: 1 } });
  return (
    <>
      <PageTitle title="SEO" description="How the website appears on Google, WhatsApp and social media: titles, descriptions, keywords and share images." />
      <SeoForm seo={resolveSeo(row, process.env.NEXT_PUBLIC_SITE_URL)} shareImagePublicId={row?.shareImagePublicId ?? null} />
    </>
  );
}
