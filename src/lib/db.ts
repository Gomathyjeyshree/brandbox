import "server-only";
import { dbAdapter } from "@/lib/db-adapter";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter: dbAdapter() });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
