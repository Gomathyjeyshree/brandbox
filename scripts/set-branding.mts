// One-off: fill the new home "Branding" section from prisma/content.ts (only while it is still empty).
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { HOME } from "../prisma/content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const r = await db.homeContent.updateMany({
  where: { id: 1, brandingHeading: "" },
  data: { brandingEyebrow: HOME.brandingEyebrow, brandingHeading: HOME.brandingHeading, brandingText: HOME.brandingText, brandingItems: HOME.brandingItems },
});
console.log("Branding section filled:", r.count);
await db.$disconnect();
