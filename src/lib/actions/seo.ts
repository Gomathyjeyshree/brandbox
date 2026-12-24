"use server";

import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/auth/dal";
import { TAG } from "@/lib/data/public";
import { SEO_PAGES } from "@/lib/seo";
import { seoSchema, type ActionState } from "@/lib/validation";
import { guard, parseForm } from "./helpers";

export async function saveSeo(_: ActionState, fd: FormData): Promise<ActionState> {
  return guard(async () => {
    await assertAdmin();
    // Inputs are named pages.<page>.<field>; gather them into one value so errors come back under the same names.
    const pages = Object.fromEntries(
      SEO_PAGES.map(({ key }) => [key, Object.fromEntries(["title", "description", "keywords", "image", "noindex"].map((f) => [f, fd.get(`pages.${key}.${f}`) ?? ""]))]),
    );
    fd.set("pages", JSON.stringify(pages));
    const p = parseForm(seoSchema, fd);
    if (!p.ok) return p.state;
    await db.seoSettings.upsert({ where: { id: 1 }, update: p.data, create: { id: 1, ...p.data } });
    updateTag(TAG.seo);
    return { ok: true, message: "SEO settings saved. The website now uses them." };
  });
}
