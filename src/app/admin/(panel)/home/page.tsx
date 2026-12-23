import { requireAdmin } from "@/lib/auth/dal";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageTitle } from "@/components/admin/PageTitle";
import { HomeForm } from "./HomeForm";

export const metadata: Metadata = { title: "Home page" };

export default async function HomeEditor() {
  await requireAdmin(); // pages render in parallel with the layout, so each one checks the session itself
  const [home, projects] = await Promise.all([
    db.homeContent.findUnique({ where: { id: 1 } }),
    db.project.findMany({ orderBy: [{ order: "asc" }], select: { id: true, title: true, featured: true, published: true } }),
  ]);
  return (
    <>
      <PageTitle title="Home page" description="Hero, introduction, statistics, featured projects and the closing call to action." />
      <HomeForm home={home} projects={projects} />
    </>
  );
}
