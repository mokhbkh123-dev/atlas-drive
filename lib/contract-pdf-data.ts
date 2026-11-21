import fs from "node:fs";
import path from "node:path";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { readSettings, settingOr } from "@/lib/settings";
import { getDict } from "@/i18n";
import type { ContractPdfInput } from "@/lib/contract-pdf";

/**
 * Everything the A4 renderer needs, loaded once so the admin download, the
 * pre-signature snapshot and the signed copy all print the same contract.
 */

const EQUIPMENT_KEYS = ["RADIO", "GPS", "MP3", "SPARE"];
const PHOTO_MAX_BYTES = 4_000_000;
const PHOTO_TIMEOUT_MS = 4000;
const PRIVATE_HOST =
  /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)/i;

export const CONTRACT_PDF_INCLUDE = {
  customer: {
    select: {
      name: true,
      phone: true,
      email: true,
      licenseNumber: true,
    },
  },
  car: {
    select: {
      brand: true,
      model: true,
      plateNumber: true,
      category: true,
      fuelType: true,
      images: {
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 4,
        select: { url: true },
      },
    },
  },
  booking: {
    include: {
      payments: {
        select: { method: true, amount: true, status: true },
      },
    },
  },
} satisfies Prisma.ContractInclude;

export type ContractPdfSource = Prisma.ContractGetPayload<{
  include: typeof CONTRACT_PDF_INCLUDE;
}>;

function parseEquipment(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (key): key is string => typeof key === "string" && EQUIPMENT_KEYS.includes(key)
    );
  } catch {
    return [];
  }
}

function parseDamages(raw: string | null): { x: number; y: number }[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((point): point is { x: number; y: number } => {
      const candidate = point as { x?: unknown; y?: unknown };
      return (
        !!point &&
        typeof point === "object" &&
        typeof candidate.x === "number" &&
        typeof candidate.y === "number" &&
        candidate.x >= 0 &&
        candidate.x <= 1 &&
        candidate.y >= 0 &&
        candidate.y <= 1
      );
    });
  } catch {
    return [];
  }
}

/** PDFKit reads JPEG and PNG only; anything else would break the export. */
function looksLikeImage(buffer: Buffer): boolean {
  if (buffer.length < 8) return false;
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return true;
  return (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  );
}

/**
 * The header shows the car's stored photo. Only local `public/` files and
 * public https URLs are read, with a private-network block, a timeout and a
 * size cap: an admin-set URL must never turn the PDF route into a probe.
 */
async function carPhoto(url: string | null): Promise<Buffer | null> {
  if (!url) return null;
  try {
    if (url.startsWith("/")) {
      const publicRoot = path.join(process.cwd(), "public");
      const file = path.join(publicRoot, decodeURIComponent(url.split("?")[0]));
      if (!file.startsWith(publicRoot + path.sep)) return null;
      const stat = fs.statSync(file);
      if (!stat.isFile() || stat.size > PHOTO_MAX_BYTES) return null;
      const buffer = fs.readFileSync(file);
      return looksLikeImage(buffer) ? buffer : null;
    }

    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || PRIVATE_HOST.test(parsed.hostname)) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PHOTO_TIMEOUT_MS);
    try {
      const response = await fetch(parsed, {
        signal: controller.signal,
        redirect: "error",
        headers: { Accept: "image/jpeg,image/png" },
      });
      if (!response.ok) return null;
      const type = response.headers.get("content-type") || "";
      if (!/^image\/(jpeg|png)\b/i.test(type)) return null;
      const declared = Number(response.headers.get("content-length") || 0);
      if (declared > PHOTO_MAX_BYTES) return null;
      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength > PHOTO_MAX_BYTES || !looksLikeImage(buffer)) return null;
      return buffer;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function buildContractPdfInput(
  contract: ContractPdfSource
): Promise<ContractPdfInput> {
  const settings = await readSettings();
  const contactDefaults = getDict("fr").contact;

  let photo: Buffer | null = null;
  for (const image of contract.car.images) {
    photo = await carPhoto(image.url);
    if (photo) break;
  }

  return {
    number: contract.number,
    status: contract.status,
    startAt: contract.startAt,
    endAt: contract.endAt,
    returnedAt: contract.booking?.returnedAt ?? null,
    total: Number(contract.total),
    deposit: Number(contract.deposit),
    checkNumber: contract.checkNumber,
    paymentNote: contract.paymentNote,
    customer: {
      firstName: contract.customerFirstName,
      lastName: contract.customerLastName,
      name: contract.customerName || contract.customer?.name || null,
      phone: contract.customerPhone || contract.customer?.phone || null,
      email: contract.customerEmail || contract.customer?.email || null,
      address: contract.customerAddress,
      birthDate: contract.customerBirthDate,
      cin: contract.customerCin,
      cinIssuedAt: contract.customerCinIssuedAt,
      license: contract.customerLicense || contract.customer?.licenseNumber || null,
      licenseAt: contract.customerLicenseAt,
    },
    secondDriver: {
      name: contract.secondDriverName,
      license: contract.secondDriverLicense,
      licenseAt: contract.secondDriverLicenseAt,
      licensePlace: contract.secondDriverLicensePlace,
    },
    car: {
      brand: contract.carBrand || contract.car.brand,
      model: contract.carModel || contract.car.model,
      plate: contract.carPlate || contract.car.plateNumber,
      category: contract.carCategory || contract.car.category,
      fuel: contract.carFuel || contract.car.fuelType,
    },
    state: {
      fuelLevel: contract.fuelLevel,
      equipment: parseEquipment(contract.equipment),
      kmStart: contract.kmStart,
      kmReturn: contract.kmReturn,
      observations: contract.observations,
      damages: parseDamages(contract.damages),
    },
    insurance: {
      allRisk: contract.insuranceAllRisk,
      passengers: contract.insurancePassengers,
    },
    payments:
      contract.booking?.payments.map((payment) => ({
        method: payment.method,
        amount: Number(payment.amount),
        status: payment.status,
      })) ?? [],
    // Same resolution as the settings form: the owner's value, otherwise the
    // site's own built-in contact details. Never sample text from a template.
    company: {
      address: settingOr(settings, "contact_address", contactDefaults.addressValue),
      phone: settingOr(
        settings,
        "whatsapp_number",
        process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ""
      ),
      email: settingOr(settings, "contact_email", contactDefaults.emailValue),
      website: settingOr(settings, "contact_website", ""),
    },
    terms: settings.contract_terms ?? null,
    photo,
  };
}

export async function loadContractPdfInput(id: string): Promise<{
  contract: ContractPdfSource;
  input: ContractPdfInput;
} | null> {
  const contract = await prisma.contract.findUnique({
    where: { id },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract) return null;
  return { contract, input: await buildContractPdfInput(contract) };
}
