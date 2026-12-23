import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { ClientsManager } from "./ClientsManager";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsAdmin() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const clients = await db.client.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <PageTitle title="Clients" description="Logos shown in the clientele wall and the scrolling logo band. Transparent PNGs look best." />
      <ClientsManager clients={clients.map((c) => ({ id: c.id, name: c.name, logoUrl: c.logoUrl, logoPublicId: c.logoPublicId, website: c.website, published: c.published, updatedAt: c.updatedAt.toISOString() }))} />
    </>
  );
}
