import { NextRequest, NextResponse } from "next/server";

import { hashPassword, verifyPassword } from "@/lib/auth";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";
import { rateLimit, rateLimitReset } from "@/lib/ratelimit";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/admin/auth/password { currentPassword, newPassword, confirmPassword }
 *
 * Changes the caller's own password (scrypt, same scheme as login).
 * Rate-limited per user + IP (5 attempts / 15 minutes).
 * All sessions of the account are revoked so existing tabs must log in
 * again with the new password. The database is the source of truth:
 * nothing here reads ADMIN_PASSWORD from the environment.
 */
export async function POST(req: NextRequest) {
  const auth = await apiAuth("settings");
  if (!auth.ok) return auth.response;
  const user = auth.user;

  let body: {
    currentPassword?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Requête invalide", code: "INVALID_INPUT" },
      { status: 400 }
    );
  }

  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  const confirmPassword = String(body.confirmPassword ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    return NextResponse.json(
      { error: "Champs obligatoires manquants", code: "MISSING_FIELDS" },
      { status: 400 }
    );
  }
  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { error: "Les mots de passe ne correspondent pas", code: "PASSWORDS_DO_NOT_MATCH" },
      { status: 400 }
    );
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "Le nouveau mot de passe doit contenir au moins 8 caractères", code: "PASSWORD_TOO_SHORT" },
      { status: 400 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `change-password:${ip}:${user.id}`;
  const limit = rateLimit(key, 5, 15 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop de tentatives", code: "RATE_LIMITED", retryAfterSec: limit.retryAfterSec },
      { status: 429 }
    );
  }

  const account = await prisma.user.findUnique({ where: { id: user.id } });
  if (!account || !verifyPassword(currentPassword, account.passwordHash)) {
    return NextResponse.json(
      { error: "Mot de passe actuel incorrect", code: "INVALID_CREDENTIALS" },
      { status: 401 }
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(newPassword) },
  });
  await logActivity(user, {
    action: "auth.password-change",
    entityType: "User",
    entityId: user.id,
    summary: `${user.email} changed their password`,
  });
  // Revokes the current session too: the client must log back in.
  await prisma.session.deleteMany({ where: { userId: user.id } });

  rateLimitReset(key);
  return NextResponse.json({ success: true, sessionsRevoked: true });
}
