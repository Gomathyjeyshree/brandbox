import "dotenv/config";
import { defineConfig } from "prisma/config";

// GoDaddy Node.js hosting sets DB_* instead of DATABASE_URL. `prisma generate` needs no database, so it must not fail without either.
const { DATABASE_URL, DB_HOST = "localhost", DB_PORT = "3306", DB_NAME = "brandbox", DB_USER = "root", DB_PASSWORD = "" } = process.env;
const e = encodeURIComponent;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: DATABASE_URL || `mysql://${e(DB_USER)}:${e(DB_PASSWORD)}@${DB_HOST}:${DB_PORT}/${e(DB_NAME)}`,
  },
});
