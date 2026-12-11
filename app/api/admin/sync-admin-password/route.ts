import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { rateLimit, rateLimitReset } from "@/lib/ratelimit";

/**
 * Temporary one-shot: sync the SUPER_ADMIN password stored in the ADMIN_PASSWORD
 * env secret into the database.
 *
 * POST /api/admin/sync-admin-password
 *   Authorization: Bearer <current ADMIN_PASSWORD value>
 *
 * The endpoint must present the exact env secret to write the hash of that same
 * secret — calling it after the secret is rotated therefore re-asserts the
 * rotated password.
 */
export async function POST(req: NextRequest) {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "Number Cars";

  if (!email || !password || password.length < 8) {
    return NextResponse.json(
      { error: "Admin env not configured", code: "ENV_MISSING" },
      { status: 503 }
    );
  }

  const token = (req.headers.get("authorization") || "").replace(
    /^Bearer\s+/i,
    ""
  );
  if (
    token.length !== password.length ||
    !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(password))
  ) {
    return NextResponse.json(
      { error: "Non autorisée", code: "UNAUTHORIZED" },
      { status: 401 }
    );
  }

  const key = `sync-admin:${req.headers.get("x-forwarded-for")?.split(",")[0]}`;
  const limit = rateLimit(key, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives", code: "RATE_LIMITED" },
      { status: 429 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  let result: "in-sync" | "updated" | "created";
  if (existing && verifyPassword(password, existing.passwordHash)) {
    result = "in-sync";
  } else if (existing) {
    await prisma.user.update({
      where: { email },
      data: { passwordHash: hashPassword(password) },
    });
    result = "updated";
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
    result = "created";
  }

  rateLimitReset(key);
  return NextResponse.json({ success: true, email, result });
}
