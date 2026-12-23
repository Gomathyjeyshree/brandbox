/**
 * One-off: move an existing database to the four-service design (Event Planning, Branding, BTL Activation, Exhibitions).
 * Older services are hidden (unpublished), not deleted, so they can be switched back on in the admin.
 * Usage: npx tsx scripts/apply-services-design.mts   (then restart the site so its cache refreshes)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { HOME, SERVICES } from "../prisma/content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const hidden = await db.$transaction(async (tx) => {
  const r = await tx.service.updateMany({ where: { slug: { notIn: SERVICES.map((s) => s.slug) } }, data: { published: false, order: 100 } });
  for (const [i, s] of SERVICES.entries()) {
    const data = { title: s.title, category: s.category, shortDescription: s.short, description: s.description, points: s.points, imageUrl: s.img, videoUrl: s.video, order: i, published: true };
    await tx.service.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
  }
  await tx.homeContent.update({ where: { id: 1 }, data: { storyIntro: HOME.storyIntro, brandingItems: HOME.brandingItems } });
  return r.count;
});
console.log("Services applied:", SERVICES.length, "| older services hidden:", hidden);
await db.$disconnect();
