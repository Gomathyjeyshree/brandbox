import { PrismaMariaDb } from "@prisma/adapter-mariadb";

/** Connects Prisma to MySQL or MariaDB. Also used by the seed and the scripts, so it must not import "server-only". */
export function dbAdapter(connection = process.env.DATABASE_URL) {
  if (!connection) throw new Error("DATABASE_URL is not set");
  const url = new URL(connection);
  if (!/^(mysql|mariadb):$/.test(url.protocol)) throw new Error("DATABASE_URL must start with mysql://");
  return new PrismaMariaDb({
    host: url.hostname.replace(/^localhost$/, "127.0.0.1"), // Node may try ::1 first, where shared hosting does not listen
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    // Shared hosting allows few connections per user. Raise it with ?connection_limit=10
    connectionLimit: Number(url.searchParams.get("connection_limit") || 5),
    // MySQL 8 logs in with a public key when the connection is not encrypted; only asked for on this machine
    allowPublicKeyRetrieval: /^(localhost|127\.0\.0\.1)$/.test(url.hostname),
  });
}
