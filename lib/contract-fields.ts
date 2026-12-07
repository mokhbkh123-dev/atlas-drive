import { NextResponse } from "next/server";

/** Editor keys that freeze once the contract is signed or closed. */
export const CONTRACT_STATE_KEYS = [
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
] as const;

/** The Contract columns the detail editor and the one-page creation form may write. */
export type ContractStateData = {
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
};

const EQUIPMENT_KEYS = ["RADIO", "GPS", "MP3", "SPARE"];
const FUEL_LEVELS = ["0", "1/2", "1"];

const TEXT_FIELDS = [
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

const DATE_FIELDS = [
  "customerBirthDate",
  "customerCinIssuedAt",
  "customerLicenseAt",
  "secondDriverLicenseAt",
] as const;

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

export function invalidContractField(): NextResponse {
  return NextResponse.json(
    { error: "Champ du contrat invalide", code: "INVALID_INPUT" },
    { status: 400 }
  );
}

export type ContractStateResult =
  | { ok: true; data: ContractStateData }
  | { ok: false; response: NextResponse };

/**
 * Validates the editor fields of a contract payload. Only the keys present in
 * `body` land in `data`, so a partial payload leaves the other columns intact.
 * `current` supplies the name parts the payload leaves out.
 */
export function parseContractState(
  body: Record<string, unknown>,
  current: { customerFirstName: string | null; customerLastName: string | null }
): ContractStateResult {
  const data: ContractStateData = {};

  if (body.deposit !== undefined) {
    const value = Number(body.deposit);
    if (!Number.isFinite(value) || value < 0 || value > 10_000_000) {
      return { ok: false, response: invalidContractField() };
    }
    data.deposit = Math.round(value * 100) / 100;
  }

  for (const [key, max] of TEXT_FIELDS) {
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
    // A part sent blank is a deliberate erase: only fall back to `current`
    // when the payload leaves the part out altogether.
    const firstName =
      body.customerFirstName !== undefined ? data.customerFirstName : current.customerFirstName;
    const lastName =
      body.customerLastName !== undefined ? data.customerLastName : current.customerLastName;
    data.customerName = [firstName, lastName].filter(Boolean).join(" ") || null;
  }

  for (const key of DATE_FIELDS) {
    if (body[key] === undefined) continue;
    const value = dateOrNull(body[key]);
    if (value === "invalid") return { ok: false, response: invalidContractField() };
    data[key] = value;
  }

  if (body.kmStart !== undefined) {
    const value = intOrNull(body.kmStart);
    if (value === "invalid") return { ok: false, response: invalidContractField() };
    data.kmStart = value;
  }
  if (body.kmReturn !== undefined) {
    const value = intOrNull(body.kmReturn);
    if (value === "invalid") return { ok: false, response: invalidContractField() };
    data.kmReturn = value;
  }

  if (body.fuelLevel !== undefined) {
    if (body.fuelLevel === null || body.fuelLevel === "") data.fuelLevel = null;
    else if (typeof body.fuelLevel === "string" && FUEL_LEVELS.includes(body.fuelLevel)) {
      data.fuelLevel = body.fuelLevel;
    } else return { ok: false, response: invalidContractField() };
  }

  if (body.equipment !== undefined) {
    const list = body.equipment;
    if (
      !Array.isArray(list) ||
      list.length > EQUIPMENT_KEYS.length ||
      list.some((item) => typeof item !== "string" || !EQUIPMENT_KEYS.includes(item))
    ) {
      return { ok: false, response: invalidContractField() };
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
      return { ok: false, response: invalidContractField() };
    }
    data.damages = list.length ? JSON.stringify(list) : null;
  }

  if (body.insuranceAllRisk !== undefined) {
    if (typeof body.insuranceAllRisk !== "boolean") {
      return { ok: false, response: invalidContractField() };
    }
    data.insuranceAllRisk = body.insuranceAllRisk;
  }
  if (body.insurancePassengers !== undefined) {
    if (typeof body.insurancePassengers !== "boolean") {
      return { ok: false, response: invalidContractField() };
    }
    data.insurancePassengers = body.insurancePassengers;
  }

  return { ok: true, data };
}
