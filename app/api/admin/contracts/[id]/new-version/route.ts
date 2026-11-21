import { NextRequest, NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import { createNewVersion } from "@/lib/contract-signing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const result = await createNewVersion(id, auth.user);
  if (!result.ok) {
    if (result.code === "CONTRACT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Contrat introuvable", code: result.code },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        error: "Seul un contrat signé peut recevoir une nouvelle version.",
        code: result.code,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ success: true, id: result.id, number: result.number });
}
