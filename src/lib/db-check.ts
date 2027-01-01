/** Temporary: says in the log why the hosted database refuses a connection. Logs no credentials. */
let ran = false;
export async function checkDb() {
  if (ran) return;
  ran = true;
  const { DATABASE_URL, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  console.error(`Error: Connection check, url ${!!DATABASE_URL}, hosted ${!!DB_HOST}, phase ${process.env.NEXT_PHASE}`);
  if (!DB_HOST) return;
  const { createConnection } = await import("mariadb");
  const kind = /^(localhost|127\.|::1)/.test(DB_HOST) ? "local" : /^[\d.]+$/.test(DB_HOST) ? "ip" : DB_HOST.startsWith("/") ? "socket" : "name";
  console.error(`Error: Connection check, address ${kind}, port ${DB_PORT}, all set ${!!(DB_NAME && DB_USER && DB_PASSWORD)}`);
  const base = { host: DB_HOST, port: Number(DB_PORT || 3306), user: DB_USER, password: DB_PASSWORD, database: DB_NAME, connectTimeout: 10000 };
  const ways = { plain: {}, "plain+key": { allowPublicKeyRetrieval: true }, tls: { ssl: { rejectUnauthorized: false } }, "tls verified": { ssl: true } };
  for (const [name, extra] of Object.entries(ways)) {
    const start = Date.now();
    try {
      const c = await createConnection({ ...base, ...extra });
      const rows = await c.query("SELECT VERSION() v, (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE()) t");
      console.error(`Error: Connection check, ${name}: ok in ${Date.now() - start}ms, ${rows[0].v}, ${rows[0].t} tables`);
      await c.end();
    } catch (e) {
      const err = e as { code?: string; sqlMessage?: string; message?: string; cause?: { code?: string; message?: string } };
      console.error(`Error: Connection check, ${name}: ${err.code} after ${Date.now() - start}ms: ${String(err.sqlMessage ?? err.message).replaceAll(DB_HOST, "<host>").replaceAll(DB_USER ?? "\0", "<user>").slice(0, 200)} ${err.cause?.code ?? ""}`);
    }
  }
}
