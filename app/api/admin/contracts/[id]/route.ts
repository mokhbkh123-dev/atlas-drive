import { NextRequest, NextResponse } from "next/server";
import type { ContractStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";
import {
  CONTRACT_STATE_KEYS,
  parseContractState,
  type ContractStateData,
} from "@/lib/contract-fields";

const STATUSES: ContractStatus[] = [
  "DRAFT",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
  "ARCHIVED",
];

const LOCKED: ContractStatus[] = ["COMPLETED", "CANCELLED", "ARCHIVED"];

export async function PATCH(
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

  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) {
    return NextResponse.json(
      { error: "Contrat introuvable", code: "CONTRACT_NOT_FOUND" },
      { status: 404 }
    );
  }

  const data: {
    status?: ContractStatus;
    archivedAt?: Date | null;
    notes?: string | null;
  } & ContractStateData = {};

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Statut invalide", code: "INVALID_STATUS" },
        { status: 400 }
      );
    }
    data.status = body.status;
    data.archivedAt = body.status === "ARCHIVED" ? new Date() : null;
  }

  // Signatures are collected by the signing module (link or agency pad), never
  // through a plain field update: the server must hash the document first.
  if (
    body.signedByName !== undefined ||
    body.signatureData !== undefined ||
    body.signatureConsent !== undefined
  ) {
    return NextResponse.json(
      { error: "Utilisez le module de signature", code: "SIGNATURE_ENDPOINT_REQUIRED" },
      { status: 400 }
    );
  }

  if (body.notes !== undefined) {
    data.notes = typeof body.notes === "string" ? body.notes.slice(0, 2000) : null;
  }

  const touchesState = CONTRACT_STATE_KEYS.some((key) => body[key] !== undefined);
  if (touchesState && LOCKED.includes(contract.status)) {
    return NextResponse.json(
      { error: "Ce contrat est clôturé et ne peut plus être modifié", code: "CONTRACT_LOCKED" },
      { status: 409 }
    );
  }
  // While a link is out or once the contract is signed, the agreement data is
  // frozen. Editing requires revoking the link (or creating a new version).
  if (touchesState && (contract.signingStatus === "PENDING" || contract.signingStatus === "SIGNED")) {
    return NextResponse.json(
      {
        error:
          "Ce contrat est verrouillé par la signature électronique. Révoquez le lien (ou créez une nouvelle version) avant de modifier ses données.",
        code: "SIGNATURE_LOCKED",
      },
      { status: 409 }
    );
  }

  const state = parseContractState(body, contract);
  if (!state.ok) return state.response;
  Object.assign(data, state.data);

  const updated = await prisma.contract.update({ where: { id }, data });

  await logActivity(auth.user, {
    action: "contract.updated",
    entityType: "Contract",
    entityId: id,
    summary: `Contrat ${contract.number} mis à jour`,
    before: { status: contract.status },
    after: data.status ? { status: data.status } : undefined,
  });

  return NextResponse.json({ success: true, contract: updated });
}
