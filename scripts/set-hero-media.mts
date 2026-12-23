// One-off: the cinematic hero's "Showtime" shot comes from the hero image (replaces the old build video).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const r = await db.homeContent.updateMany({ where: { id: 1, heroMediaUrl: "/video/hero-build.mp4" }, data: { heroMediaUrl: "/ai/stage-4.jpg", heroMediaType: "IMAGE", heroPosterUrl: null } });
console.log("Hero media updated:", r.count);
await db.$disconnect();
