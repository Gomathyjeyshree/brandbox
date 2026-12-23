"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { deleteStored } from "@/lib/media/storage";
import { eventSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm, uniqueSlug } from "./helpers";

export async function saveEvent(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(eventSchema, fd);
    if (!p.ok) return p.state;
    const { date, slug: wanted, ...rest } = p.data;
    const slug = await uniqueSlug(wanted || undefined, rest.title, async (s) => !!(await db.event.findFirst({ where: { slug: s, NOT: id ? { id } : undefined }, select: { id: true } })));
    const data = { ...rest, slug, startsAt: date };
    if (id) {
      const old = await db.event.findUniqueOrThrow({ where: { id } });
      await db.event.update({ where: { id }, data });
      if (old.imagePublicId && old.imagePublicId !== data.imagePublicId) await deleteStored(old.imagePublicId);
    } else {
      await db.event.create({ data });
    }
    updateTag(TAG.events);
    return { ok: true, message: id ? "Event saved." : "Event added." };
  });
}

export async function deleteEvent(id: string) {
  await assertAdmin();
  const e = await db.event.delete({ where: { id } });
  await deleteStored(e.imagePublicId);
  updateTag(TAG.events);
}

export async function toggleEventPublished(id: string, published: boolean) {
  await assertAdmin();
  await db.event.update({ where: { id }, data: { published } });
  updateTag(TAG.events);
}
