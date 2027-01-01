// One-off, from the client's photo list (1 January 2027): only the new event photos stay on the site, the Praj stall goes,
// and two photos missed in the first import join their projects. Hidden projects stay in the dashboard as drafts. Safe to run again.
import "dotenv/config";
import sharp from "sharp";
import { dbAdapter } from "../src/lib/db-adapter";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: dbAdapter() });
const HIDE = ["workday-unwind-26", "colgate-ballroom-event", "tata-motors-shell-gala", "leap-conference", "soft-suave-13-years", "live-band-night", "property-expo-hall", "praj-stall"];
const ADD = { "malabar-express-avenue": "br-malabar-escalators", "karur-vysya-bank-stall": "st-kvb-open-side" };

const { count } = await db.project.updateMany({ where: { slug: { in: HIDE } }, data: { published: false, featured: false } });
for (const [slug, photo] of Object.entries(ADD)) {
  const url = `/gallery/${photo}.jpg`, p = await db.project.findUnique({ where: { slug }, include: { images: true } });
  if (!p || p.images.some((i) => i.url === url)) continue;
  const { width, height, size } = await sharp(`public${url}`).metadata();
  const order = Math.max(...p.images.map((i) => i.order)) + 1;
  await db.projectImage.create({ data: { projectId: p.id, url, alt: `${p.title}, photo ${order + 1}`, width, height, bytes: size ?? null, order } });
}
console.log(`Hidden: ${count}. On the site: ${await db.project.count({ where: { published: true } })} projects.`);
await db.$disconnect();
