"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { deleteStored } from "@/lib/media/storage";
import { serviceSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm, uniqueSlug } from "./helpers";

export async function saveService(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(serviceSchema, fd);
    if (!p.ok) return p.state;
    const slug = await uniqueSlug(p.data.slug, p.data.title, async (s) => !!(await db.service.findFirst({ where: { slug: s, NOT: id ? { id } : undefined } })));
    const data = { ...p.data, slug };
    if (id) {
      const old = await db.service.findUniqueOrThrow({ where: { id } });
      await db.service.update({ where: { id }, data });
      if (old.imagePublicId && old.imagePublicId !== data.imagePublicId) await deleteStored(old.imagePublicId);
      if (old.videoPublicId && old.videoPublicId !== data.videoPublicId) await deleteStored(old.videoPublicId);
    } else {
      const max = await db.service.aggregate({ _max: { order: true } });
      await db.service.create({ data: { ...data, order: (max._max.order ?? -1) + 1 } });
    }
    updateTag(TAG.services);
    if (!id) redirect("/admin/services?saved=1");
    return { ok: true, message: "Service saved." };
  });
}

export async function deleteService(id: string) {
  await assertAdmin();
  const s = await db.service.delete({ where: { id } });
  await Promise.all([deleteStored(s.imagePublicId), deleteStored(s.videoPublicId)]);
  updateTag(TAG.services);
}

export async function toggleServicePublished(id: string, published: boolean) {
  await assertAdmin();
  await db.service.update({ where: { id }, data: { published } });
  updateTag(TAG.services);
}

export async function reorderServices(ids: string[]) {
  await assertAdmin();
  await db.$transaction(ids.slice(0, 500).map((id, order) => db.service.update({ where: { id }, data: { order } })));
  updateTag(TAG.services);
}
