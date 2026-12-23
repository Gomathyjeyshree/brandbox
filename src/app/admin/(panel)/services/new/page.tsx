import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/PageTitle";
import { ServiceForm } from "../ServiceForm";

export const metadata: Metadata = { title: "New service" };

export default async function NewService() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  return (
    <>
      <PageTitle title="New service" back={{ href: "/admin/services", label: "Services" }} />
      <ServiceForm service={null} />
    </>
  );
}
