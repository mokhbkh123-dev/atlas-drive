import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("messages");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const parsed: unknown = await req.json().catch(() => null);
  if (!parsed || typeof parsed !== "object") {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }
  const body = parsed as Record<string, unknown>;

  const existing = await prisma.message.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Message introuvable" }, { status: 404 });
  }

  const data: { readAt?: Date | null; archivedAt?: Date | null } = {};
  if (typeof body.read === "boolean") data.readAt = body.read ? existing.readAt ?? new Date() : null;
  if (typeof body.archived === "boolean") data.archivedAt = body.archived ? existing.archivedAt ?? new Date() : null;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Aucune modification" }, { status: 400 });
  }

  const updated = await prisma.message.update({ where: { id }, data });

  await logActivity(auth.user, {
    action: "message.updated",
    entityType: "Message",
    entityId: id,
    summary: `${existing.subject} — ${existing.email}`,
    before: { readAt: existing.readAt, archivedAt: existing.archivedAt },
    after: { readAt: updated.readAt, archivedAt: updated.archivedAt },
  });

  return NextResponse.json({ ok: true });
}
