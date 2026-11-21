import { NextRequest, NextResponse } from "next/server";
import type { ContractStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const STATUSES: ContractStatus[] = [
  "DRAFT",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
  "ARCHIVED",
];

const EQUIPMENT_KEYS = ["RADIO", "GPS", "MP3", "SPARE"];
const FUEL_LEVELS = ["0", "1/2", "1"];
const LOCKED: ContractStatus[] = ["COMPLETED", "CANCELLED", "ARCHIVED"];

function str(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function dateOrNull(value: unknown): Date | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? "invalid" : parsed;
}

function intOrNull(value: unknown): number | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 5_000_000) return "invalid";
  return parsed;
}

function splitName(full: string | null): { firstName: string | null; lastName: string | null } {
  const trimmed = (full || "").trim();
  if (!trimmed) return { firstName: null, lastName: null };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: null };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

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
    deposit?: number;
    customerName?: string | null;
    customerFirstName?: string | null;
    customerLastName?: string | null;
    customerPhone?: string | null;
    customerEmail?: string | null;
    customerAddress?: string | null;
    customerBirthDate?: Date | null;
    customerCin?: string | null;
    customerCinIssuedAt?: Date | null;
    customerLicense?: string | null;
    customerLicenseAt?: Date | null;
    secondDriverName?: string | null;
    secondDriverLicense?: string | null;
    secondDriverLicenseAt?: Date | null;
    secondDriverLicensePlace?: string | null;
    carPlate?: string | null;
    carCategory?: string | null;
    carFuel?: string | null;
    fuelLevel?: string | null;
    equipment?: string | null;
    kmStart?: number | null;
    kmReturn?: number | null;
    observations?: string | null;
    damages?: string | null;
    insuranceAllRisk?: boolean;
    insurancePassengers?: boolean;
    checkNumber?: string | null;
    paymentNote?: string | null;
  } = {};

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

  const stateKeys = [
    "deposit",
    "customerName",
    "customerFirstName",
    "customerLastName",
    "customerPhone",
    "customerEmail",
    "customerAddress",
    "customerBirthDate",
    "customerCin",
    "customerCinIssuedAt",
    "customerLicense",
    "customerLicenseAt",
    "secondDriverName",
    "secondDriverLicense",
    "secondDriverLicenseAt",
    "secondDriverLicensePlace",
    "carPlate",
    "carCategory",
    "carFuel",
    "fuelLevel",
    "equipment",
    "kmStart",
    "kmReturn",
    "observations",
    "damages",
    "insuranceAllRisk",
    "insurancePassengers",
    "checkNumber",
    "paymentNote",
  ];
  const touchesState = stateKeys.some((key) => body[key] !== undefined);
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

  const invalid = () =>
    NextResponse.json(
      { error: "Champ du contrat invalide", code: "INVALID_INPUT" },
      { status: 400 }
    );

  if (body.deposit !== undefined) {
    const value = Number(body.deposit);
    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) return invalid();
    data.deposit = Math.round(value * 100) / 100;
  }

  const textFields = [
    ["customerName", 120],
    ["customerFirstName", 60],
    ["customerLastName", 80],
    ["customerPhone", 32],
    ["customerEmail", 160],
    ["customerAddress", 240],
    ["customerCin", 64],
    ["customerLicense", 64],
    ["secondDriverName", 120],
    ["secondDriverLicense", 64],
    ["secondDriverLicensePlace", 120],
    ["carPlate", 32],
    ["carCategory", 64],
    ["carFuel", 32],
    ["observations", 2000],
    ["checkNumber", 64],
    ["paymentNote", 500],
  ] as const;
  for (const [key, max] of textFields) {
    if (body[key] !== undefined) data[key] = str(body[key], max);
  }

  // Nom and Prénom are printed separately on the agreement; keep the full
  // customerName in sync so the admin list and the PDF never disagree.
  const fullNameTouched = body.customerName !== undefined;
  const partsTouched =
    body.customerFirstName !== undefined || body.customerLastName !== undefined;
  if (fullNameTouched && !partsTouched) {
    const parts = splitName(data.customerName ?? null);
    data.customerFirstName = parts.firstName;
    data.customerLastName = parts.lastName;
  } else if (partsTouched) {
    const firstName = data.customerFirstName ?? contract.customerFirstName ?? "";
    const lastName = data.customerLastName ?? contract.customerLastName ?? "";
    data.customerName = [firstName, lastName].filter(Boolean).join(" ") || null;
  }

  const dateFields = [
    "customerBirthDate",
    "customerCinIssuedAt",
    "customerLicenseAt",
    "secondDriverLicenseAt",
  ] as const;
  for (const key of dateFields) {
    if (body[key] === undefined) continue;
    const value = dateOrNull(body[key]);
    if (value === "invalid") return invalid();
    data[key] = value;
  }

  if (body.kmStart !== undefined) {
    const value = intOrNull(body.kmStart);
    if (value === "invalid") return invalid();
    data.kmStart = value;
  }
  if (body.kmReturn !== undefined) {
    const value = intOrNull(body.kmReturn);
    if (value === "invalid") return invalid();
    data.kmReturn = value;
  }

  if (body.fuelLevel !== undefined) {
    if (body.fuelLevel === null || body.fuelLevel === "") data.fuelLevel = null;
    else if (typeof body.fuelLevel === "string" && FUEL_LEVELS.includes(body.fuelLevel)) {
      data.fuelLevel = body.fuelLevel;
    } else return invalid();
  }

  if (body.equipment !== undefined) {
    const list = body.equipment;
    if (
      !Array.isArray(list) ||
      list.length > EQUIPMENT_KEYS.length ||
      list.some((item) => typeof item !== "string" || !EQUIPMENT_KEYS.includes(item))
    ) {
      return invalid();
    }
    data.equipment = list.length ? JSON.stringify([...new Set(list)]) : null;
  }

  if (body.damages !== undefined) {
    const list = body.damages;
    if (
      !Array.isArray(list) ||
      list.length > 40 ||
      list.some((item) => {
        const point = item as { x?: unknown; y?: unknown };
        return (
          typeof item !== "object" ||
          item === null ||
          typeof point.x !== "number" ||
          typeof point.y !== "number" ||
          point.x < 0 ||
          point.x > 1 ||
          point.y < 0 ||
          point.y > 1
        );
      })
    ) {
      return invalid();
    }
    data.damages = list.length ? JSON.stringify(list) : null;
  }

  if (body.insuranceAllRisk !== undefined) {
    if (typeof body.insuranceAllRisk !== "boolean") return invalid();
    data.insuranceAllRisk = body.insuranceAllRisk;
  }
  if (body.insurancePassengers !== undefined) {
    if (typeof body.insurancePassengers !== "boolean") return invalid();
    data.insurancePassengers = body.insurancePassengers;
  }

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
