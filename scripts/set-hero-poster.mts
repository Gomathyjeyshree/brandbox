// One-off: the hero poster is the video's first frame (only if it is still the old default).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const r = await db.homeContent.updateMany({ where: { id: 1, heroPosterUrl: "/ai/hero-show.jpg" }, data: { heroPosterUrl: "/ai/build-1.jpg" } });
console.log("Hero poster updated:", r.count);
await db.$disconnect();
