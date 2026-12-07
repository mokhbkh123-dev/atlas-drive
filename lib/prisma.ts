// Single Prisma client for the app; the global cache keeps dev reloads cheap.
// The driver is chosen from DATABASE_URL: Postgres (Vercel/remote) or SQLite (local file).
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

function createAdapter() {
  const url = process.env.DATABASE_URL || "file:./dev.db";
  if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    return new PrismaPg(new Pool({ connectionString: url }));
  }
  return new PrismaBetterSqlite3({ url });
}

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter: createAdapter() });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
