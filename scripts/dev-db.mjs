// Starts a real PostgreSQL 17 server for local development (no install needed).
// Data lives in ./.pgdata. Production uses any hosted PostgreSQL via DATABASE_URL.
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../.pgdata", import.meta.url));
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "postgres", port: 5434, persistent: true });

const fresh = !existsSync(dir);
if (fresh) await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("brandbox");
} catch {
  /* already exists */
}
console.log("PostgreSQL ready on postgresql://postgres:postgres@localhost:5434/brandbox (Ctrl+C to stop)");

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
