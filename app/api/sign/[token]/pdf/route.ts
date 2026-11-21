import { NextRequest, NextResponse } from "next/server";

import { rateLimit } from "@/lib/ratelimit";
import { SIGN_SECURITY_HEADERS, httpsBlocked } from "@/lib/sign-request";
import {
  ensurePresentedDocument,
  getStoredDocument,
  markPresentedViewed,
  requestMeta,
  resolveSignToken,
} from "@/lib/contract-signing";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function pdf(pdfBytes: Buffer, filename: string, inline: boolean) {
  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      ...SIGN_SECURITY_HEADERS,
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

function error(code: string, status: number, message: string) {
  return NextResponse.json(
    { error: message, code },
    { status, headers: { ...SIGN_SECURITY_HEADERS, "Cache-Control": "no-store" } }
  );
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  if (httpsBlocked(req)) {
    return error("HTTPS_REQUIRED", 403, "Cette page exige une connexion sécurisée HTTPS.");
  }

  const meta = requestMeta(req.headers);
  const limit = rateLimit(`sign-pdf:${meta.ip ?? "unknown"}`, 60, 10 * 60_000);
  if (!limit.ok) {
    return error("RATE_LIMITED", 429, "Trop de demandes. Réessayez dans quelques minutes.");
  }

  const { token } = await params;
  const resolved = await resolveSignToken(token);
  if (resolved.state === "invalid") {
    return error("INVALID_TOKEN", 404, "Lien de signature introuvable.");
  }
  if (resolved.state === "expired" || resolved.state === "revoked") {
    return error("LINK_CLOSED", 410, "Ce lien de signature n'est plus actif.");
  }

  const contract = await prisma.contract.findUnique({
    where: { id: resolved.link.contractId },
    select: { number: true },
  });
  if (!contract) return error("INVALID_TOKEN", 404, "Lien de signature introuvable.");

  const download = req.nextUrl.searchParams.get("download") === "1";

  if (resolved.state === "signed") {
    const stored = await getStoredDocument(resolved.link.contractId, "SIGNED");
    if (!stored) return error("SIGNED_MISSING", 409, "Le PDF signé est indisponible.");
    return pdf(stored.bytes, `${contract.number}-signe.pdf`, !download);
  }

  const presented = await ensurePresentedDocument(resolved.link.contractId);
  if (!presented) return error("PRESENTED_MISSING", 409, "Contrat indisponible.");
  await markPresentedViewed(resolved.link.contractId, meta);
  return pdf(presented, `${contract.number}.pdf`, !download);
}
