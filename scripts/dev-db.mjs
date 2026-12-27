// Starts a private MySQL-compatible server for local development, using the MariaDB that comes with XAMPP.
// It has its own data (./.mysqldata) and port, so XAMPP's own databases are never touched.
// Another copy of MariaDB can be used with MYSQL_BIN=<its bin folder>.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import mariadb from "mariadb";

const bin = process.env.MYSQL_BIN || "C:/xampp/mysql/bin";
const dir = fileURLToPath(new URL("../.mysqldata", import.meta.url));
const PORT = 3307, PASSWORD = "brandbox";

if (!existsSync(join(bin, "mysqld.exe"))) {
  console.error(`No MariaDB in ${bin}. Install XAMPP, set MYSQL_BIN, or point DATABASE_URL at any MySQL 8 / MariaDB 10.4+ server.`);
  process.exit(1);
}
if (!existsSync(join(dir, "mysql"))) {
  const r = spawnSync(join(bin, "mysql_install_db.exe"), [`--datadir=${dir}`, `--password=${PASSWORD}`], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
const server = spawn(join(bin, "mysqld.exe"), ["--no-defaults", `--datadir=${dir}`, `--port=${PORT}`, "--bind-address=127.0.0.1", "--character-set-server=utf8mb4", "--collation-server=utf8mb4_unicode_ci", "--console"], { stdio: ["ignore", "ignore", "inherit"] });
server.on("exit", (code) => process.exit(code ?? 0));

for (let i = 0; ; i++) {
  try {
    const c = await mariadb.createConnection({ host: "127.0.0.1", port: PORT, user: "root", password: PASSWORD });
    await c.query("CREATE DATABASE IF NOT EXISTS brandbox CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    const stop = () => c.query("SHUTDOWN").catch(() => server.kill());
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
    setInterval(() => c.ping().catch(() => {}), 60_000);
    break;
  } catch (e) {
    if (i > 40) throw e;
    await new Promise((r) => setTimeout(r, 500));
  }
}
console.log(`MySQL ready on mysql://root:${PASSWORD}@localhost:${PORT}/brandbox (Ctrl+C to stop)`);
