/**
 * The client wall, in the client's own order. Safe to run again: existing clients keep their logo, new ones are added.
 * Rebuild afterwards (or save a client in the admin) so the site shows it.
 *   npx tsx scripts/add-clients.mts
 */
import "dotenv/config";
import { dbAdapter } from "../src/lib/db-adapter";
import { PrismaClient } from "../src/generated/prisma/client";
import { CLIENTS } from "../prisma/content";

const db = new PrismaClient({ adapter: dbAdapter() });
for (const [order, [name, file]] of CLIENTS.entries()) {
  const logoUrl = `/clients/${file}.png`;
  const had = await db.client.findFirst({ where: { OR: [{ name }, { logoUrl }] } });
  if (had) await db.client.update({ where: { id: had.id }, data: { order } });
  else await db.client.create({ data: { name, logoUrl, order } });
}
// Taken off the wall at the client's request; still in the admin as hidden
await db.client.updateMany({ where: { logoUrl: "/clients/lubi.png" }, data: { published: false } });
console.log(await db.client.count(), "clients");
await db.$disconnect();
