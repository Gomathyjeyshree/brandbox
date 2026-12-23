"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { deleteStored } from "@/lib/media/storage";
import { projectSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm, uniqueSlug } from "./helpers";

export async function saveProject(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(projectSchema, fd);
    if (!p.ok) return p.state;
    const { images, ...rest } = p.data;
    if (images.length === 0) return { ok: false, errors: { images: "Add at least one image" }, message: "Add at least one image." };
    const slug = await uniqueSlug(rest.slug, rest.title, async (s) => !!(await db.project.findFirst({ where: { slug: s, NOT: id ? { id } : undefined } })));
    const data = { ...rest, slug };

    let projectId = id;
    let removed: (string | null)[] = [];
    await db.$transaction(async (tx) => {
      if (projectId) {
        await tx.project.update({ where: { id: projectId }, data });
        const existing = await tx.projectImage.findMany({ where: { projectId } });
        const keep = new Set(images.map((i) => i.id).filter(Boolean));
        const gone = existing.filter((e) => !keep.has(e.id));
        const still = new Set(images.map((i) => i.publicId).filter(Boolean));
        removed = gone.map((g) => g.publicId).filter((pid) => !still.has(pid));
        await tx.projectImage.deleteMany({ where: { id: { in: gone.map((g) => g.id) } } });
      } else {
        const max = await tx.project.aggregate({ _max: { order: true } });
        projectId = (await tx.project.create({ data: { ...data, order: (max._max.order ?? -1) + 1 } })).id;
      }
      for (const [order, img] of images.entries()) {
        const fields = { url: img.url, publicId: img.publicId ?? null, kind: img.kind, alt: img.alt || data.title, width: img.width ?? null, height: img.height ?? null, bytes: img.bytes ?? null, order };
        if (img.id && id) await tx.projectImage.updateMany({ where: { id: img.id, projectId: projectId! }, data: fields });
        else await tx.projectImage.create({ data: { ...fields, projectId: projectId! } });
      }
    });
    await Promise.all(removed.map(deleteStored));
    updateTag(TAG.projects);
    if (!id) redirect(`/admin/projects/${projectId}?created=1`);
    return { ok: true, message: "Project saved." };
  });
}

export async function deleteProject(id: string) {
  await assertAdmin();
  const imgs = await db.projectImage.findMany({ where: { projectId: id }, select: { publicId: true } });
  await db.project.delete({ where: { id } });
  await Promise.all(imgs.map((i) => deleteStored(i.publicId)));
  updateTag(TAG.projects);
}

export async function toggleProject(id: string, field: "published" | "featured", value: boolean) {
  await assertAdmin();
  await db.project.update({ where: { id }, data: { [field]: value } });
  updateTag(TAG.projects);
}

export async function reorderProjects(ids: string[]) {
  await assertAdmin();
  await db.$transaction(ids.slice(0, 1000).map((id, order) => db.project.update({ where: { id }, data: { order } })));
  updateTag(TAG.projects);
}
