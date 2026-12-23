import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProjectForm } from "../ProjectForm";

export const metadata: Metadata = { title: "New project" };

export default async function NewProject() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  return (
    <>
      <PageTitle title="New project" back={{ href: "/admin/projects", label: "Projects" }} />
      <ProjectForm project={null} />
    </>
  );
}
