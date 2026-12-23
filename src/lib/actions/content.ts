"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { aboutSchema, homeSchema, settingsSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm } from "./helpers";

export async function saveHome(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(homeSchema, fd);
    if (!p.ok) return p.state;
    const { featuredIds, ...data } = p.data;
    await db.$transaction([
      db.homeContent.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } }),
      db.project.updateMany({ where: { featured: true, id: { notIn: featuredIds } }, data: { featured: false } }),
      db.project.updateMany({ where: { id: { in: featuredIds } }, data: { featured: true } }),
    ]);
    updateTag(TAG.home);
    updateTag(TAG.projects);
    return { ok: true, message: "Home page saved." };
  });
}

export async function saveAbout(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(aboutSchema, fd);
    if (!p.ok) return p.state;
    await db.aboutContent.upsert({ where: { id: 1 }, update: p.data, create: { id: 1, ...p.data } });
    updateTag(TAG.about);
    return { ok: true, message: "About page saved." };
  });
}

export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    const p = parseForm(settingsSchema, fd);
    if (!p.ok) return p.state;
    const { socialLinks, ...data } = p.data;
    await db.$transaction([
      db.siteSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } }),
      db.socialLink.deleteMany({ where: { settingsId: 1 } }),
      db.socialLink.createMany({ data: socialLinks.map((s, i) => ({ ...s, order: i, settingsId: 1 })) }),
    ]);
    updateTag(TAG.settings);
    return { ok: true, message: "Contact information saved." };
  });
}
