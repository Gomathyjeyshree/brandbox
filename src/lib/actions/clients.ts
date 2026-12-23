"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { deleteStored } from "@/lib/media/storage";
import { clientSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm } from "./helpers";

export async function saveClient(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(clientSchema, fd);
    if (!p.ok) return p.state;
    if (id) {
      const old = await db.client.findUniqueOrThrow({ where: { id } });
      await db.client.update({ where: { id }, data: p.data });
      if (old.logoPublicId && old.logoPublicId !== p.data.logoPublicId) await deleteStored(old.logoPublicId);
    } else {
      const max = await db.client.aggregate({ _max: { order: true } });
      await db.client.create({ data: { ...p.data, order: (max._max.order ?? -1) + 1 } });
    }
    updateTag(TAG.clients);
    return { ok: true, message: id ? "Client saved." : "Client added." };
  });
}

export async function deleteClient(id: string) {
  await assertAdmin();
  const c = await db.client.delete({ where: { id } });
  await deleteStored(c.logoPublicId);
  updateTag(TAG.clients);
}

export async function toggleClientPublished(id: string, published: boolean) {
  await assertAdmin();
  await db.client.update({ where: { id }, data: { published } });
  updateTag(TAG.clients);
}

export async function reorderClients(ids: string[]) {
  await assertAdmin();
  await db.$transaction(ids.slice(0, 500).map((id, order) => db.client.update({ where: { id }, data: { order } })));
  updateTag(TAG.clients);
}
