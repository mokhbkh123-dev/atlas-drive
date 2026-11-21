import { NextRequest, NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import {
  createSignLink,
  getAdminSignLink,
  requestMeta,
  revokeSignLink,
} from "@/lib/contract-signing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function publicLink(req: NextRequest, token: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const origin =
    configured && /^https:\/\//i.test(configured)
      ? configured.replace(/\/+$/, "")
      : req.nextUrl.origin;
  return `${origin}/fr/sign/${token}`;
}

function errorResponse(code: string, status: number, message: string) {
  return NextResponse.json({ error: message, code }, { status });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const link = await getAdminSignLink(id);
  if (!link) {
    return NextResponse.json({ success: true, link: null });
  }
  return NextResponse.json({
    success: true,
    link: {
      url: publicLink(req, link.token),
      expiresAt: link.expiresAt,
      expired: link.expired,
      signingStatus: link.signingStatus,
    },
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const result = await createSignLink(id, auth.user, requestMeta(req.headers));
  if (!result.ok) {
    if (result.code === "CONTRACT_NOT_FOUND") {
      return errorResponse(result.code, 404, "Contrat introuvable");
    }
    if (result.code === "CONTRACT_SIGNED") {
      return errorResponse(
        result.code,
        409,
        "Ce contrat est déjà signé : créez une nouvelle version pour le modifier."
      );
    }
    return errorResponse(
      result.code,
      409,
      "Ce contrat est annulé ou archivé et ne peut pas être envoyé pour signature."
    );
  }

  return NextResponse.json({
    success: true,
    link: {
      url: publicLink(req, result.token),
      expiresAt: result.expiresAt,
      expired: false,
      signingStatus: "PENDING",
    },
  });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const result = await revokeSignLink(id, auth.user, requestMeta(req.headers));
  if (!result.ok) {
    if (result.code === "CONTRACT_NOT_FOUND") {
      return errorResponse(result.code, 404, "Contrat introuvable");
    }
    if (result.code === "CONTRACT_SIGNED") {
      return errorResponse(result.code, 409, "Un contrat signé ne peut pas être révoqué.");
    }
    return errorResponse(result.code, 404, "Aucun lien de signature actif.");
  }
  return NextResponse.json({ success: true });
}
