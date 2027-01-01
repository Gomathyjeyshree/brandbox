import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageTitle, Notice } from "@/components/admin/PageTitle";
import { ProjectForm } from "../ProjectForm";
import { DeleteProject } from "./DeleteProject";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProject({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const project = await db.project.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } } } });
  const settings = await db.siteSettings.findUnique({ where: { id: 1 }, select: { showPortfolio: true } });
  if (!project) notFound();
  return (
    <>
      {sp.created && <Notice>Project created.</Notice>}
      <PageTitle
        title={project.title}
        back={{ href: "/admin/projects", label: "Projects" }}
        actions={
          <>
            {project.published && settings?.showPortfolio && <a href={`/portfolio/${project.slug}`} target="_blank" className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-teal">View on site</a>}
            <DeleteProject id={project.id} title={project.title} />
          </>
        }
      />
      <ProjectForm project={project} />
    </>
  );
}
