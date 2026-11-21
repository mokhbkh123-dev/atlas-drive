import { NextRequest, NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import { requestMeta, signInAgency } from "@/lib/contract-signing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { error: "Corps JSON invalide", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }

  const result = await signInAgency(
    id,
    { signedByName: body.signedByName, signatureData: body.signatureData },
    auth.user,
    requestMeta(req.headers)
  );
  if (!result.ok) {
    switch (result.code) {
      case "CONTRACT_NOT_FOUND":
        return NextResponse.json(
          { error: "Contrat introuvable", code: result.code },
          { status: 404 }
        );
      case "CONTRACT_SIGNED":
        return NextResponse.json(
          { error: "Ce contrat est déjà signé", code: result.code },
          { status: 409 }
        );
      case "CONTRACT_INACTIVE":
        return NextResponse.json(
          { error: "Contrat annulé ou archivé", code: result.code },
          { status: 409 }
        );
      default:
        return NextResponse.json(
          { error: "Signature invalide", code: result.code },
          { status: 400 }
        );
    }
  }

  return NextResponse.json({
    success: true,
    signedAt: result.signedAt,
    signedDocumentHash: result.signedDocumentHash,
  });
}
