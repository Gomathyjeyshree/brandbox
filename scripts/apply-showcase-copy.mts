/**
 * One-off: copy for the "Your brand, everywhere" and "Details make the difference" sections.
 * Only replaces the original default headings and empty descriptions, so text edited in the admin is kept.
 * Usage: npx tsx scripts/apply-showcase-copy.mts   (then restart the site so its cache refreshes)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { ABOUT, HOME } from "../prisma/content";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const home = await db.homeContent.updateMany({ where: { id: 1, brandingHeading: "Your brand, *everywhere it matters.*" }, data: { brandingHeading: HOME.brandingHeading } });
const why = await db.aboutContent.updateMany({ where: { id: 1, whyHeading: "Details make the difference." }, data: { whyHeading: ABOUT.whyHeading } });

const about = await db.aboutContent.findUnique({ where: { id: 1 } });
const current = (about?.highlights ?? []) as { title: string; text: string }[];
const highlights = current.map((h) => (h.text ? h : { ...h, text: ABOUT.highlights.find((d) => d.title === h.title)?.text ?? "" }));
await db.aboutContent.updateMany({ where: { id: 1 }, data: { highlights } });

console.log("Headings updated:", home.count + why.count, "| highlights with text:", highlights.filter((h) => h.text).length);
await db.$disconnect();
