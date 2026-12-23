"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { enquiryUpdateSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm } from "./helpers";

export async function updateEnquiry(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    const me = await assertAdmin();
    const p = parseForm(enquiryUpdateSchema, fd);
    if (!p.ok) return p.state;
    const e = await db.enquiry.findUniqueOrThrow({ where: { id } });
    const changed = e.status !== p.data.status;
    if (!changed && !p.data.note) return { ok: false, message: "Change the status or add a note." };
    await db.enquiry.update({
      where: { id },
      data: {
        status: p.data.status,
        history: { create: { fromStatus: changed ? e.status : null, toStatus: changed ? p.data.status : null, note: p.data.note, actorId: me.id } },
      },
    });
    revalidatePath(`/admin/enquiries/${id}`);
    return { ok: true, message: "Enquiry updated." };
  });
}

export async function quickStatus(id: string, status: "NEW" | "CONTACTED" | "COMPLETED") {
  const me = await assertAdmin();
  const e = await db.enquiry.findUniqueOrThrow({ where: { id } });
  if (e.status === status) return;
  await db.enquiry.update({ where: { id }, data: { status, history: { create: { fromStatus: e.status, toStatus: status, actorId: me.id } } } });
  revalidatePath("/admin/enquiries");
}

export async function deleteEnquiry(id: string) {
  await assertAdmin();
  await db.enquiry.delete({ where: { id } });
  revalidatePath("/admin/enquiries");
}
