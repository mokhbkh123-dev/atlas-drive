/**
 * Syncs the SUPER_ADMIN password to DATABASE_URL from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Runs in the Vercel build (production Postgres) and locally (SQLite dev.db).
 * Idempotent: only rewrites the hash when it no longer matches the env password.
 * Skips silently when credentials are not configured so the build never breaks.
 */
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

function createPrisma() {
  const url = process.env.DATABASE_URL || "file:./dev.db";
  const adapter =
    url.startsWith("postgres://") || url.startsWith("postgresql://")
      ? new PrismaPg(new Pool({ connectionString: url }))
      : new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(pw, stored) {
  const [scheme, salt, hash] = (stored || "").split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const candidate = crypto.scryptSync(pw, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const name = process.env.ADMIN_NAME || "Number Cars";

if (!email || !password || password.length < 8) {
  console.log("bootstrap-admin-db: ADMIN_EMAIL/ADMIN_PASSWORD not set; skipping.");
  process.exit(0);
}

const prisma = createPrisma();
try {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && verifyPassword(password, existing.passwordHash)) {
    console.log(`bootstrap-admin-db: admin ${email} already in sync.`);
  } else if (existing) {
    await prisma.user.update({
      where: { email },
      data: { passwordHash: hashPassword(password) },
    });
    console.log(`bootstrap-admin-db: password synced for existing admin ${email}.`);
  } else {
    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(password),
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log(`bootstrap-admin-db: created SUPER_ADMIN ${email}.`);
  }
} finally {
  await prisma.$disconnect();
}
