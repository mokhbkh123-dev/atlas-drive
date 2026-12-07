/**
 * Server-side validation for vehicle create/update payloads.
 * Shared by the fleet API routes so clients can never bypass the rules.
 */

export const CAR_CATEGORIES = [
  "Économique",
  "Citadine",
  "Compacte",
  "Berline",
  "SUV / 4x4",
  "Familiale",
  "Utilitaire",
  "Premium",
] as const;
export const CAR_TRANSMISSIONS = ["Automatique", "Manuelle"] as const;
export const CAR_FUELS = ["Essence", "Diesel", "Hybride", "Électrique"] as const;
export const CAR_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export const CAR_OPERATIONAL_STATUSES = [
  "AVAILABLE",
  "RENTED",
  "MAINTENANCE",
  "UNAVAILABLE",
] as const;

export type CarCategory = (typeof CAR_CATEGORIES)[number];
export type CarTransmission = (typeof CAR_TRANSMISSIONS)[number];
export type CarFuel = (typeof CAR_FUELS)[number];
export type CarStatusValue = (typeof CAR_STATUSES)[number];
export type CarOperationalStatus = (typeof CAR_OPERATIONAL_STATUSES)[number];

export type CarImagePayload = {
  url: string;
  alt: string | null;
  isCover: boolean;
};

export type CarPayload = {
  brand: string;
  model: string;
  name: string;
  year: number | null;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  doors: number;
  dailyPrice: number; // auto-set from dailyPrice1to6
  dailyPrice1to6: number; // required
  dailyPrice7plus: number; // required
  weeklyPrice: number | null;
  monthlyPrice: number | null;
  deposit: number;
  description: string | null;
  plateNumber: string | null;
  vin: string | null;
  internalCode: string | null;
  internalNotes: string | null;
  registrationDate: Date | null;
  insuranceExpiryAt: Date | null;
  technicalInspectionAt: Date | null;
  airConditioning: boolean;
  mileage: number | null;
  features: string[];
  locationId: string | null;
  status: CarStatusValue;
  operationalStatus: CarOperationalStatus;
  images: CarImagePayload[];
  // Advantages
  hasInsurance: boolean;
  isExcellentCondition: boolean;
  hasBabySeat: boolean;
  hasSecondDriver: boolean;
  hasRoofBars: boolean;
};

export type CarParseResult =
  | { ok: true; value: CarPayload }
  | { ok: false; message: string };

const IMAGE_URL_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i;

function fail(message: string): CarParseResult {
  return { ok: false, message };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
  values: readonly T[],
  value: string
): value is T {
  return (values as readonly string[]).includes(value);
}

export function parseCarPayload(input: unknown): CarParseResult {
  if (!isRecord(input)) {
    return fail("Corps de requête invalide");
  }

  const text = (key: string): string =>
    typeof input[key] === "string" ? (input[key] as string).trim() : "";

  const numberFrom = (value: unknown): number => {
    if (typeof value === "number") return value;
    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }
    return Number.NaN;
  };

  const brand = text("brand");
  const model = text("model");
  const name = text("name");
  if (!brand || !model || !name) {
    return fail("Marque, modèle et nom sont obligatoires");
  }

  const category = text("category");
  if (!isOneOf(CAR_CATEGORIES, category)) {
    return fail("Catégorie invalide");
  }

  const transmission = text("transmission");
  if (!isOneOf(CAR_TRANSMISSIONS, transmission)) {
    return fail("Transmission invalide");
  }

  const fuelType = text("fuelType");
  if (!isOneOf(CAR_FUELS, fuelType)) {
    return fail("Carburant invalide");
  }

  const seats = numberFrom(input.seats);
  if (!Number.isInteger(seats) || seats < 1) {
    return fail("Le nombre de places doit être au moins 1");
  }

  const doors = numberFrom(input.doors);
  if (!Number.isInteger(doors) || doors < 1) {
    return fail("Le nombre de portes doit être au moins 1");
  }

  let year: number | null = null;
  if (
    input.year !== undefined &&
    input.year !== null &&
    input.year !== ""
  ) {
    year = numberFrom(input.year);
    if (!Number.isInteger(year) || year < 1950 || year > 2100) {
      return fail("L'année doit être comprise entre 1950 et 2100");
    }
  }

  // Tiered pricing (stored as EUR) - both required
  const dailyPrice1to6 = numberFrom(input.dailyPrice1to6);
  if (!Number.isFinite(dailyPrice1to6) || dailyPrice1to6 <= 0) {
    return fail("Le prix journalier (1-6 jours) est obligatoire et doit être positif");
  }

  const dailyPrice7plus = numberFrom(input.dailyPrice7plus);
  if (!Number.isFinite(dailyPrice7plus) || dailyPrice7plus <= 0) {
    return fail("Le prix journalier (7+ jours) est obligatoire et doit être positif");
  }

  // dailyPrice is optional - will be auto-set from dailyPrice1to6 if not provided
  const dailyPrice = numberFrom(input.dailyPrice);
  if (!Number.isFinite(dailyPrice) || dailyPrice < 0) {
    // Allow 0 or missing - will be derived from dailyPrice1to6
  }

  // Helper for optional price fields
  const optionalPrice = (
    key: string,
    label: string
  ): number | null | CarParseResult => {
    const raw = input[key];
    if (raw === undefined || raw === null || raw === "") return null;
    const value = numberFrom(raw);
    if (!Number.isFinite(value) || value < 0) {
      return fail(`${label} doit être un montant positif ou nul`);
    }
    return value;
  };

  // weeklyPrice and monthlyPrice are optional (deprecated, kept for historical data)
  const weeklyPrice = optionalPrice("weeklyPrice", "Le prix hebdomadaire");
  if (weeklyPrice !== null && typeof weeklyPrice === "object") return weeklyPrice;

  const monthlyPrice = optionalPrice("monthlyPrice", "Le prix mensuel");
  if (monthlyPrice !== null && typeof monthlyPrice === "object") return monthlyPrice;

  // deposit is optional, defaults to 0
  let deposit = 0;
  if (input.deposit !== undefined && input.deposit !== null && input.deposit !== "") {
    deposit = numberFrom(input.deposit);
    if (!Number.isFinite(deposit) || deposit < 0) {
      return fail("La caution doit être un montant positif ou nul");
    }
  }

  let mileage: number | null = null;
  if (
    input.mileage !== undefined &&
    input.mileage !== null &&
    input.mileage !== ""
  ) {
    mileage = numberFrom(input.mileage);
    if (!Number.isInteger(mileage) || mileage < 0) {
      return fail("Le kilométrage doit être un entier positif ou nul");
    }
  }

  if (
    input.airConditioning !== undefined &&
    input.airConditioning !== null &&
    typeof input.airConditioning !== "boolean"
  ) {
    return fail("Valeur de climatisation invalide");
  }
  const airConditioning = input.airConditioning === true;

  const statusRaw = text("status") || "DRAFT";
  if (!isOneOf(CAR_STATUSES, statusRaw)) {
    return fail("Statut invalide");
  }

  let features: string[] = [];
  if (input.features !== undefined && input.features !== null) {
    if (!Array.isArray(input.features)) {
      return fail("La liste des équipements est invalide");
    }
    const seen = new Set<string>();
    for (const item of input.features) {
      if (typeof item !== "string") continue;
      const label = item.trim();
      if (!label || seen.has(label)) continue;
      if (label.length > 100) {
        return fail("Un équipement ne peut pas dépasser 100 caractères");
      }
      seen.add(label);
    }
    features = Array.from(seen);
    if (features.length > 50) {
      return fail("Trop d'équipements (50 maximum)");
    }
  }

  const images: CarImagePayload[] = [];
  if (input.images !== undefined && input.images !== null) {
    if (!Array.isArray(input.images)) {
      return fail("La liste des images est invalide");
    }
    for (const raw of input.images) {
      if (!isRecord(raw)) {
        return fail("Image invalide");
      }
      const url = typeof raw.url === "string" ? raw.url.trim() : "";
      const alt =
        typeof raw.alt === "string" && raw.alt.trim()
          ? raw.alt.trim()
          : null;
      if (!url) return fail("L'URL de l'image est requise");
      if (url.length > 2000 || !IMAGE_URL_PATTERN.test(url)) {
        return fail("URL d'image invalide");
      }
      if (alt && alt.length > 250) {
        return fail("Le texte alternatif est trop long");
      }
      images.push({ url, alt, isCover: raw.isCover === true });
    }
    if (images.length > 20) {
      return fail("Trop d'images (20 maximum)");
    }
  }

  const description = text("description");
  if (description.length > 5000) {
    return fail("La description est trop longue");
  }

  const plateNumber = text("plateNumber");
  if (plateNumber.length > 32) {
    return fail("L'immatriculation est trop longue");
  }

  const vin = text("vin");
  if (vin.length > 64) {
    return fail("Le numéro VIN est trop long");
  }

  const internalCode = text("internalCode");
  if (internalCode.length > 32) {
    return fail("Le code interne est trop long");
  }

  const internalNotes = text("internalNotes");
  if (internalNotes.length > 2000) {
    return fail("Les notes internes sont trop longues");
  }

  // Date-only strings are pinned to UTC midnight so the stored value never
  // shifts with the server timezone.
  const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
  const dateErrors: string[] = [];
  const parseDateField = (key: string, label: string): Date | null => {
    const raw = input[key];
    if (raw === undefined || raw === null || raw === "") return null;
    if (typeof raw !== "string" && typeof raw !== "number") {
      dateErrors.push(`${label} invalide`);
      return null;
    }
    const normalized =
      typeof raw === "string" && DATE_ONLY.test(raw.trim())
        ? `${raw.trim()}T00:00:00.000Z`
        : raw;
    const value = new Date(normalized);
    if (Number.isNaN(value.getTime())) {
      dateErrors.push(`${label} invalide`);
      return null;
    }
    const year = value.getUTCFullYear();
    if (year < 1900 || year > 2100) {
      dateErrors.push(`${label} hors plage (1900-2100)`);
      return null;
    }
    return value;
  };

  const registrationDate = parseDateField(
    "registrationDate",
    "La date d'immatriculation"
  );
  const insuranceExpiryAt = parseDateField(
    "insuranceExpiryAt",
    "L'échéance d'assurance"
  );
  const technicalInspectionAt = parseDateField(
    "technicalInspectionAt",
    "La date de la visite technique"
  );
  if (dateErrors.length > 0) return fail(dateErrors[0]);

  const operationalStatusRaw = text("operationalStatus") || "AVAILABLE";
  if (!isOneOf(CAR_OPERATIONAL_STATUSES, operationalStatusRaw)) {
    return fail("Statut opérationnel invalide");
  }

  // Advantages
  const hasInsurance = input.hasInsurance === true;
  const isExcellentCondition = input.isExcellentCondition === true;
  const hasBabySeat = input.hasBabySeat === true;
  const hasSecondDriver = input.hasSecondDriver === true;
  const hasRoofBars = input.hasRoofBars === true;

  const locationId = text("locationId");

  // Auto-set dailyPrice from dailyPrice1to6 if not provided (for backward compat)
  const finalDailyPrice = Number.isFinite(dailyPrice) && dailyPrice >= 0 ? dailyPrice : dailyPrice1to6;

  return {
    ok: true,
    value: {
      brand,
      model,
      name,
      year,
      category,
      transmission,
      fuelType,
      seats,
      doors,
      dailyPrice: finalDailyPrice,
      dailyPrice1to6,
      dailyPrice7plus,
      weeklyPrice,
      monthlyPrice,
      deposit,
      description: description || null,
      plateNumber: plateNumber || null,
      vin: vin || null,
      internalCode: internalCode || null,
      internalNotes: internalNotes || null,
      registrationDate,
      insuranceExpiryAt,
      technicalInspectionAt,
      airConditioning,
      mileage,
      features,
      locationId: locationId || null,
      status: statusRaw,
      operationalStatus: operationalStatusRaw,
      images,
      hasInsurance,
      isExcellentCondition,
      hasBabySeat,
      hasSecondDriver,
      hasRoofBars,
    },
  };
}

/** The cover is the flagged image, else the first — the flag is never unset. */
export function coverIndexOf(images: CarImagePayload[]): number {
  // First image is the cover when none is flagged.
  const index = images.findIndex((image) => image.isCover);
  return index >= 0 ? index : 0;
}

/** Extract Prisma's error code without importing the runtime namespace. */
export function prismaErrorCode(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

/** Column names behind a P2002, so the message can name the right field. */
export function uniqueViolationTarget(error: unknown): string[] {
  const target = (error as { meta?: { target?: unknown } })?.meta?.target;
  if (Array.isArray(target)) return target.map(String);
  if (typeof target === "string") return [target];
  return [];
}

/** Car has three unique columns; a P2002 must not always blame the plate. */
export function uniqueConflict(error: unknown): {
  code: string;
  message: string;
} {
  const target = uniqueViolationTarget(error);
  if (target.includes("internalCode")) {
    return {
      code: "INTERNAL_CODE_TAKEN",
      message: "Ce code interne est déjà utilisé",
    };
  }
  return { code: "PLATE_TAKEN", message: "Cette immatriculation est déjà utilisée" };
}
