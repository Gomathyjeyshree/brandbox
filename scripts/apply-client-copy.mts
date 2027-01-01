/**
 * Puts the client's approved wording for the home and About pages into the database.
 * Safe to run again. Rebuild afterwards (or save any page in the admin) so the site shows it.
 *   npx tsx scripts/apply-client-copy.mts
 */
import "dotenv/config";
import { dbAdapter } from "../src/lib/db-adapter";
import { PrismaClient } from "../src/generated/prisma/client";
import { ABOUT, HOME, SERVICES } from "../prisma/content";

const db = new PrismaClient({ adapter: dbAdapter() });
const { heroHeading, secondaryCtaText, secondaryCtaHref, coreServices, brandingText } = HOME;
await db.homeContent.update({ where: { id: 1 }, data: { heroHeading, secondaryCtaText, secondaryCtaHref, coreServices, brandingText } });
await db.aboutContent.update({ where: { id: 1 }, data: { intro: ABOUT.intro, body: ABOUT.body } });
await db.siteSettings.update({ where: { id: 1 }, data: { showPortfolio: true } });
for (const title of ["Event Planning", "Branding", "Brand Activation"]) {
  const { count } = await db.service.updateMany({ where: { title, published: true }, data: { shortDescription: SERVICES.find((s) => s.title === title)!.short } });
  console.log(title, count);
}
await db.$disconnect();
