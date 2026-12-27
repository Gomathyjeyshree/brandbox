/**
 * One-off: copies everything from the old PostgreSQL database into the MySQL one in DATABASE_URL.
 * The MySQL tables must exist (npm run db:deploy) and be empty; --replace empties them first.
 * Usage: npx tsx scripts/copy-from-postgres.mts [postgres url] [--replace]
 */
import "dotenv/config";
import pg from "pg";
import { dbAdapter } from "../src/lib/db-adapter";
import { PrismaClient } from "../src/generated/prisma/client";

const args = process.argv.slice(2);
const from = args.find((a) => !a.startsWith("--")) ?? "postgresql://postgres:postgres@localhost:5434/brandbox";
pg.types.setTypeParser(1114, (v) => new Date(`${v.replace(" ", "T")}Z`)); // Prisma stores UTC without a zone
const old = new pg.Client({ connectionString: from });
const db = new PrismaClient({ adapter: dbAdapter() });

// Parents before children
const MODELS = ["AdminUser", "SiteSettings", "SeoSettings", "SocialLink", "HomeContent", "AboutContent", "Service", "Project", "ProjectImage", "Client", "Enquiry", "EnquiryHistory", "Event"] as const;
type Table = { count(): Promise<number>; deleteMany(): Promise<unknown>; createMany(a: { data: unknown[] }): Promise<unknown> };
const table = (m: string) => (db as unknown as Record<string, Table>)[m[0].toLowerCase() + m.slice(1)];

await old.connect();
try {
  if (args.includes("--replace")) for (const m of [...MODELS].reverse()) await table(m).deleteMany();
  for (const m of MODELS) if (await table(m).count()) throw new Error(`${m} already has rows. Add --replace to overwrite everything in the MySQL database.`);
  for (const m of MODELS) {
    const { rows } = await old.query(`SELECT * FROM "${m}"`);
    if (rows.length) await table(m).createMany({ data: rows });
    console.log(m.padEnd(16), rows.length);
  }
} finally {
  await old.end();
  await db.$disconnect();
}
