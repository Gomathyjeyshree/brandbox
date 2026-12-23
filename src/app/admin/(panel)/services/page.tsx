import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { PageTitle, Empty, Notice, primaryBtn } from "@/components/admin/PageTitle";
import { ServicesList } from "./ServicesList";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdmin({ searchParams }: PageProps<"/admin/services">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const sp = await searchParams;
  const services = await db.service.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }], select: { id: true, title: true, slug: true, imageUrl: true, category: true, published: true } });
  return (
    <>
      {sp.saved && <Notice>Service created.</Notice>}
      <PageTitle
        title="Services"
        description="Each service gets a section on the Services page and links to its projects."
        actions={<Link href="/admin/services/new" className={primaryBtn}><Plus className="size-4" aria-hidden /> Add service</Link>}
      />
      {services.length ? <ServicesList services={services} /> : <Empty>No services yet. Add your first service.</Empty>}
    </>
  );
}
