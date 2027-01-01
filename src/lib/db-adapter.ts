import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const isLocal = (host: string) => /^(localhost|127\.0\.0\.1)$/.test(host);

/** GoDaddy Node.js hosting sets DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD itself. */
function hostedAdapter() {
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_HOST || !DB_NAME || !DB_USER) {
    // They are missing while GoDaddy builds the app; nothing connects then, so the build may go on
    if (process.env.NEXT_PHASE === "phase-production-build") return new PrismaMariaDb({ host: "127.0.0.1" });
    throw new Error("Set DATABASE_URL, or DB_HOST, DB_NAME and DB_USER");
  }
  const local = isLocal(DB_HOST);
  return new PrismaMariaDb({
    host: DB_HOST.replace(/^localhost$/, "127.0.0.1"),
    port: Number(DB_PORT || 3306),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    connectionLimit: 5,
    connectTimeout: 10000, // the default of one second is short for a database on another machine
    allowPublicKeyRetrieval: local,
    // Encrypted, but not verified: the host publishes no CA bundle or hostname to check against
    ...(local ? {} : { ssl: { rejectUnauthorized: false } }),
  });
}

/** Connects Prisma to MySQL or MariaDB. Also used by the seed and the scripts, so it must not import "server-only". */
export function dbAdapter(connection = process.env.DATABASE_URL) {
  if (process.env.DB_HOST || !connection) return hostedAdapter(); // the host's own settings win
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
    allowPublicKeyRetrieval: isLocal(url.hostname),
  });
}
