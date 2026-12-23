import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { ServiceForm } from "../ServiceForm";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditService({ params }: PageProps<"/admin/services/[id]">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const { id } = await params;
  const service = await db.service.findUnique({ where: { id } });
  if (!service) notFound();
  return (
    <>
      <PageTitle title={service.title} back={{ href: "/admin/services", label: "Services" }} actions={<a href={`/services#${service.slug}`} target="_blank" className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-teal">View on site</a>} />
      <ServiceForm service={service} />
    </>
  );
}
