import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { PageTitle, Empty, Notice, primaryBtn } from "@/components/admin/PageTitle";
import { ProjectsList } from "./ProjectsList";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsAdmin({ searchParams }: PageProps<"/admin/projects">) {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const sp = await searchParams;
  const projects = await db.project.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      client: true,
      featured: true,
      published: true,
      images: { orderBy: { order: "asc" }, take: 1, select: { url: true, kind: true } },
      _count: { select: { images: true } },
    },
  });
  return (
    <>
      {sp.deleted && <Notice>Project deleted.</Notice>}
      <PageTitle
        title="Projects"
        description="Your portfolio. Drag to set the order on the Portfolio page; toggle featured to show a project on the home page."
        actions={<Link href="/admin/projects/new" className={primaryBtn}><Plus className="size-4" aria-hidden /> Add project</Link>}
      />
      {projects.length ? <ProjectsList projects={projects} /> : <Empty>No projects yet. Add your first project.</Empty>}
    </>
  );
}
