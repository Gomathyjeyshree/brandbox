// One-off: give the seeded events their photos without touching other content.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { EVENTS } from "../prisma/content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
let n = 0;
for (const e of EVENTS) if (e.imageUrl) n += (await db.event.updateMany({ where: { slug: e.slug, imageUrl: null }, data: { imageUrl: e.imageUrl } })).count;
console.log("Event images set:", n);
await db.$disconnect();
