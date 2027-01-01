import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

const missing = (e: unknown) => (e as { code?: string }).code === "P2021"; // the table does not exist
const exists = async () => db.siteSettings.count().then(() => true, (e) => { if (missing(e)) return false; throw e; });

/**
 * MySQL on Windows exports table names in lower case, which Linux hosting treats as other tables.
 * Gives them the names the app uses. Rows and foreign keys stay as they are.
 */
async function fixNames() {
  const rows = await db.$queryRaw<{ name: string }[]>`SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()`;
  const names = new Set(rows.map((r) => r.name));
  const wrong = Object.values(Prisma.ModelName).filter((m) => !names.has(m) && names.has(m.toLowerCase()));
  if (!wrong.length) return;
  await db.$executeRawUnsafe(`RENAME TABLE ${wrong.map((m) => `\`${m.toLowerCase()}\` TO \`${m}\``).join(", ")}`);
  console.log("Table names corrected:", wrong.join(", "));
}

let checked: { at: number; result: Promise<boolean> } | undefined;

/** False until the database has its tables. Asked outside "use cache" and again every 30 seconds, so an import shows soon. */
export function imported() {
  if (!checked || Date.now() - checked.at > 30_000) {
    const result = exists().then(async (ok) => ok || (await fixNames(), exists()));
    checked = { at: Date.now(), result };
    result.catch(() => { checked = undefined; });
  }
  return checked.result;
}
