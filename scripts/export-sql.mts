/**
 * Writes the whole database (tables and content) to one .sql file that phpMyAdmin can import on the hosting.
 * The file holds enquiries and admin password hashes: never commit or share it.
 * Usage: npx tsx scripts/export-sql.mts [file]
 */
import "dotenv/config";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import mariadb from "mariadb";

const file = process.argv[2] ?? "brandbox-mysql.sql";
const url = new URL(process.env.DATABASE_URL!);
const c = await mariadb.createConnection({
  host: url.hostname.replace(/^localhost$/, "127.0.0.1"), port: Number(url.port || 3306), user: decodeURIComponent(url.username), password: decodeURIComponent(url.password), database: decodeURIComponent(url.pathname.slice(1)),
  dateStrings: true, bigIntAsNumber: true, allowPublicKeyRetrieval: true,
});

// Table names come from the migrations, not from the server: MySQL on Windows lists them in lower case, and Linux hosting is case-sensitive.
const dir = "prisma/migrations";
const schema = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort().map((d) => readFileSync(`${dir}/${d}/migration.sql`, "utf8")).join("\n");
const tables = [...schema.matchAll(/CREATE TABLE `(\w+)`/g)].map((m) => m[1]);

const out = ["-- BrandBox website database. Import into an empty MySQL 8 / MariaDB 10.4+ database.", "SET NAMES utf8mb4;", "SET FOREIGN_KEY_CHECKS = 0;", "", schema];
// Prisma's own list of applied migrations, so `prisma migrate deploy` carries on from here
out.push("CREATE TABLE `_prisma_migrations` (`id` VARCHAR(36) NOT NULL, `checksum` VARCHAR(64) NOT NULL, `finished_at` DATETIME(3) NULL, `migration_name` VARCHAR(255) NOT NULL, `logs` TEXT NULL, `rolled_back_at` DATETIME(3) NULL, `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), `applied_steps_count` INTEGER UNSIGNED NOT NULL DEFAULT 0, PRIMARY KEY (`id`)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;", "");

for (const t of [...tables, "_prisma_migrations"]) {
  const rows: Record<string, unknown>[] = await c.query(`SELECT * FROM \`${t}\``);
  for (const r of rows) {
    const values = Object.values(r).map((v) => (v !== null && typeof v === "object" ? c.escape(JSON.stringify(v)) : c.escape(v)));
    out.push(`INSERT INTO \`${t}\` (${Object.keys(r).map((k) => `\`${k}\``).join(", ")}) VALUES (${values.join(", ")});`);
  }
  console.log(t.padEnd(20), rows.length);
}
out.push("", "SET FOREIGN_KEY_CHECKS = 1;", "");
writeFileSync(file, out.join("\n"));
await c.end();
console.log(`\n${file} is ready.`);
