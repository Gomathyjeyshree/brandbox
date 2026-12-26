/**
 * One-off: replace the site copy in an existing database with prisma/content.ts
 * (home, about, contact details, services). Projects, clients, enquiries and users are untouched.
 * Usage: npx tsx scripts/apply-site-content.mts
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { ABOUT, HOME, SERVICES, SETTINGS } from "../prisma/content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

await db.siteSettings.update({ where: { id: 1 }, data: SETTINGS });
await db.homeContent.update({ where: { id: 1 }, data: HOME });
await db.aboutContent.update({ where: { id: 1 }, data: ABOUT });

const keep = SERVICES.map((s) => s.slug);
await db.service.deleteMany({ where: { slug: { notIn: keep } } });
for (const [i, s] of SERVICES.entries()) {
  const data = { title: s.title, category: s.category, shortDescription: s.short, description: s.short, points: s.points, imageUrl: s.img, videoUrl: s.video, order: i, published: true };
  await db.service.upsert({ where: { slug: s.slug }, update: data, create: { slug: s.slug, ...data } });
}

console.log("Site content applied:", SERVICES.length, "services");
await db.$disconnect();
