import "server-only";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { readSettings } from "@/lib/settings";
import {
  SMART_QR_BUTTONS,
  DEFAULT_BUTTONS,
  DEFAULT_COLORS,
  DEFAULT_LOGO_URL,
  DEFAULT_WELCOME,
  SMART_QR_LOCALES,
  type SmartQrButtonState,
  type SmartQrConfig,
  type SmartQrLocale,
  type SmartQrStats,
} from "@/lib/smart-qr-types";

export { buildVCard } from "@/lib/smart-qr-types";
export type {
  SmartQrButtonKey,
  SmartQrButtonState,
  SmartQrColors,
  SmartQrConfig,
  SmartQrLocale,
  SmartQrStats,
} from "@/lib/smart-qr-types";

// ---------------------------------------------------------------------------
// URLs
// ---------------------------------------------------------------------------

const HEX = /^#[0-9a-fA-F]{6}$/;
const HTTP_URL = /^https?:\/\/[^\s]+$/i;
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

/**
 * Origin encoded by the QR and used by the default links. A real domain in
 * NEXT_PUBLIC_SITE_URL wins; otherwise the host actually serving the request
 * is used, so production downloads always carry the public site URL instead of
 * the localhost fallback, while local dev keeps encoding localhost.
 */
export async function siteOrigin(): Promise<string> {
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (env && !LOCAL_ORIGIN.test(env)) return env;
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host")?.split(",")[0]?.trim() || h.get("host")?.trim() || "";
    if (host) {
      const proto =
        h.get("x-forwarded-proto")?.split(",")[0]?.trim() || (LOCAL_HOST.test(host) ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // outside a request scope (build, scripts): fall through to the static default
  }
  return env || "http://localhost:3000";
}

/** The permanent public URL encoded by the QR code — never changes. */
export async function publicQrUrl(): Promise<string> {
  return `${await siteOrigin()}/qr`;
}

export async function defaultBookingUrl(): Promise<string> {
  return `${await siteOrigin()}/fr/booking`;
}

export function utcDayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function dayKey(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return utcDayKey(d);
}

// ---------------------------------------------------------------------------
// Config access & validation
// ---------------------------------------------------------------------------

function asUrl(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  if (!value) return fallback;
  if (value.startsWith("/") || HTTP_URL.test(value)) return value.slice(0, 2048);
  return fallback;
}

function asColor(raw: unknown, fallback: string): string {
  return typeof raw === "string" && HEX.test(raw.trim()) ? raw.trim() : fallback;
}

function asText(raw: unknown, fallback: string, max: number): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  return value.length > max ? value.slice(0, max) : value;
}

function asButtons(raw: unknown, fallback: SmartQrButtonState[]): SmartQrButtonState[] {
  if (!Array.isArray(raw) || raw.length !== SMART_QR_BUTTONS.length) return fallback;
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return fallback;
    const key = (entry as { key?: unknown }).key;
    if (typeof key !== "string" || !SMART_QR_BUTTONS.includes(key as SmartQrButtonState["key"])) {
      return fallback;
    }
    if (seen.has(key)) return fallback;
    seen.add(key);
  }
  return SMART_QR_BUTTONS.map((key) => {
    const entry = raw.find((b) => (b as { key: string }).key === key) as { enabled?: unknown };
    return { key, enabled: entry?.enabled !== false };
  });
}

function asWelcome(raw: unknown): Record<SmartQrLocale, string> {
  const fallback = DEFAULT_WELCOME;
  if (!raw || typeof raw !== "object") return fallback;
  return {
    fr: asText((raw as Record<string, unknown>).fr, fallback.fr, 4000),
    en: asText((raw as Record<string, unknown>).en, fallback.en, 4000),
    ar: asText((raw as Record<string, unknown>).ar, fallback.ar, 4000),
  };
}

/**
 * Lenient normalization used when reading stored JSON: a field that is
 * *absent* falls back to the default, while an explicitly blank field stays
 * blank (the owner deliberately cleared it).
 */
export function normalizeConfig(raw: unknown, base: SmartQrConfig): SmartQrConfig {
  if (!raw || typeof raw !== "object") return base;
  const src = raw as Record<string, unknown>;
  const colors = src.colors && typeof src.colors === "object" ? (src.colors as Record<string, unknown>) : {};
  const str = (value: unknown, fallback: string, max: number): string => {
    if (typeof value === "undefined") return fallback;
    if (typeof value !== "string") return "";
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (trimmed.length > max) return trimmed.slice(0, max);
    return trimmed;
  };
  const link = (value: unknown, fallback: string): string => {
    if (typeof value !== "string") return fallback;
    const value_ = value.trim();
    if (!value_) return "";
    if (value_.startsWith("/") || HTTP_URL.test(value_)) return value_.slice(0, 2048);
    return fallback;
  };
  return {
    brandName: str(src.brandName, base.brandName, 60),
    logoUrl: link(src.logoUrl, base.logoUrl),
    phone: str(src.phone, "", 32),
    whatsapp: str(src.whatsapp, "", 20),
    instagram: link(src.instagram, ""),
    facebook: link(src.facebook, ""),
    website: link(src.website, ""),
    bookingUrl: link(src.bookingUrl, base.bookingUrl) || base.bookingUrl,
    mapsUrl: link(src.mapsUrl, ""),
    address: str(src.address, "", 200),
    colors: {
      background: asColor(colors.background, base.colors.background),
      surface: asColor(colors.surface, base.colors.surface),
      text: asColor(colors.text, base.colors.text),
      accent: asColor(colors.accent, base.colors.accent),
      accentText: asColor(colors.accentText, base.colors.accentText),
    },
    buttons: asButtons(src.buttons, base.buttons),
    welcome: asWelcome(src.welcome),
  };
}

/** Strict validation for the admin PATCH — returns a French error message. */
export async function validateConfig(input: unknown): Promise<{ ok: true; config: SmartQrConfig } | { ok: false; error: string; code: string }> {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Configuration invalide", code: "INVALID_INPUT" };
  }
  const src = input as Record<string, unknown>;

  if (typeof src.brandName !== "string" || !src.brandName.trim() || src.brandName.trim().length > 60) {
    return { ok: false, error: "Le nom de l'entreprise doit contenir entre 1 et 60 caractères.", code: "INVALID_BRAND_NAME" };
  }

  for (const key of ["phone", "whatsapp", "instagram", "facebook", "website", "bookingUrl", "mapsUrl", "address", "logoUrl"] as const) {
    if (src[key] !== undefined && typeof src[key] !== "string") {
      return { ok: false, error: `Valeur invalide pour ${key}.`, code: "INVALID_FIELD" };
    }
  }

  const phone = typeof src.phone === "string" ? src.phone : "";
  if (phone.trim().length > 32) {
    return { ok: false, error: "Le numéro de téléphone est trop long.", code: "FIELD_TOO_LONG" };
  }
  if (!/^[+0-9()\s.\-]*$/.test(phone)) {
    return { ok: false, error: "Numéro de téléphone invalide.", code: "INVALID_PHONE" };
  }

  const waDigits = typeof src.whatsapp === "string" ? src.whatsapp.replace(/[^0-9]/g, "") : "";
  if (waDigits && (waDigits.length < 6 || waDigits.length > 15)) {
    return { ok: false, error: "Le numéro WhatsApp doit contenir entre 6 et 15 chiffres.", code: "INVALID_WHATSAPP" };
  }

  for (const key of ["instagram", "facebook", "website", "bookingUrl", "mapsUrl"] as const) {
    const value = typeof src[key] === "string" ? src[key].trim() : "";
    if (value && (!HTTP_URL.test(value) || value.length > 2048)) {
      return { ok: false, error: `Lien ${key} invalide.`, code: "INVALID_URL" };
    }
  }
  if (typeof src.bookingUrl !== "string" || !src.bookingUrl.trim()) {
    return { ok: false, error: "Le lien de réservation est obligatoire.", code: "REQUIRED_FIELDS" };
  }

  if (!src.colors || typeof src.colors !== "object") {
    return { ok: false, error: "Couleurs manquantes.", code: "REQUIRED_FIELDS" };
  }
  const colors = src.colors as Record<string, unknown>;
  for (const key of ["background", "surface", "text", "accent", "accentText"] as const) {
    if (typeof colors[key] !== "string" || !HEX.test(colors[key])) {
      return { ok: false, error: `Couleur ${key} invalide (format #RRGGBB).`, code: "INVALID_COLOR" };
    }
  }

  if (!Array.isArray(src.buttons) || src.buttons.length !== SMART_QR_BUTTONS.length) {
    return { ok: false, error: "Liste des boutons invalide.", code: "INVALID_BUTTONS" };
  }
  const keys = src.buttons.map((b) => (b as { key?: unknown }).key);
  if (keys.some((k) => typeof k !== "string" || !SMART_QR_BUTTONS.includes(k as never))) {
    return { ok: false, error: "Bouton inconnu.", code: "INVALID_BUTTONS" };
  }
  if (new Set(keys).size !== keys.length) {
    return { ok: false, error: "Chaque bouton doit apparaître une seule fois.", code: "INVALID_BUTTONS" };
  }
  for (const b of src.buttons) {
    if (typeof (b as { enabled?: unknown }).enabled !== "boolean") {
      return { ok: false, error: "L'état d'un bouton est invalide.", code: "INVALID_BUTTONS" };
    }
  }

  if (!src.welcome || typeof src.welcome !== "object") {
    return { ok: false, error: "Message de bienvenue manquant.", code: "REQUIRED_FIELDS" };
  }
  for (const locale of SMART_QR_LOCALES) {
    const value = (src.welcome as Record<string, unknown>)[locale];
    if (typeof value !== "string" || value.length > 4000) {
      return { ok: false, error: `Message ${locale} invalide.`, code: "INVALID_WELCOME" };
    }
  }

  // Build the canonical config from the strict defaults so omitted keys still
  // resolve to safe values.
  const base = await baseDefaults();

  return {
    ok: true,
    config: {
      brandName: (src.brandName as string).trim(),
      logoUrl: asUrl(src.logoUrl, base.logoUrl),
      phone: (src.phone as string).trim(),
      whatsapp: waDigits || "",
      instagram: (src.instagram as string).trim(),
      facebook: (src.facebook as string).trim(),
      website: (src.website as string).trim(),
      bookingUrl: (src.bookingUrl as string).trim(),
      mapsUrl: (src.mapsUrl as string).trim(),
      address: (src.address as string).trim(),
      colors: {
        background: (colors.background as string).trim().toLowerCase(),
        surface: (colors.surface as string).trim().toLowerCase(),
        text: (colors.text as string).trim().toLowerCase(),
        accent: (colors.accent as string).trim().toLowerCase(),
        accentText: (colors.accentText as string).trim().toLowerCase(),
      },
      buttons: src.buttons.map((b) => {
        const item = b as { key: string; enabled: boolean };
        return { key: item.key as SmartQrButtonState["key"], enabled: item.enabled };
      }),
      welcome: {
        fr: (src.welcome as Record<string, string>).fr.trim(),
        en: (src.welcome as Record<string, string>).en.trim(),
        ar: (src.welcome as Record<string, string>).ar.trim(),
      },
    },
  };
}

async function baseDefaults(): Promise<SmartQrConfig> {
  return {
    brandName: "NumberCars",
    logoUrl: DEFAULT_LOGO_URL,
    phone: "",
    whatsapp: "",
    instagram: "",
    facebook: "",
    website: "",
    bookingUrl: await defaultBookingUrl(),
    mapsUrl: "",
    address: "",
    colors: { ...DEFAULT_COLORS },
    buttons: DEFAULT_BUTTONS.map((b) => ({ ...b })),
    welcome: { ...DEFAULT_WELCOME },
  };
}

/** The "as published" defaults — built from site settings and env so the QR
 * page works before the owner ever opens the editor. */
export async function defaultConfig(): Promise<SmartQrConfig> {
  const [settings, origin, base] = await Promise.all([readSettings(), siteOrigin(), baseDefaults()]);
  const whatsapp =
    settings.whatsapp_number || process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  return {
    ...base,
    bookingUrl: `${origin}/fr/booking`,
    logoUrl: DEFAULT_LOGO_URL,
    whatsapp,
    instagram: settings.instagram_url || "",
    facebook: settings.facebook_url || "",
    website: settings.contact_website ? `https://${settings.contact_website}` : origin,
    address: settings.contact_address || "",
  };
}

/** The published config, merged over the current defaults. Never throws. */
export async function getSmartQrConfig(): Promise<SmartQrConfig> {
  const [row, defaults] = await Promise.all([prisma.smartQrConfig.findUnique({ where: { id: 1 } }), defaultConfig()]);
  if (!row) return defaults;
  let stored: unknown = null;
  try {
    stored = JSON.parse(row.data);
  } catch {
    stored = null;
  }
  return repairStaleLinks(normalizeConfig(stored, defaults), defaults);
}

const STALE_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/i;

function isStaleUrl(value: string): boolean {
  const m = value.match(/^https?:\/\/([^/]+)(\/.*)?$/i);
  return Boolean(m && (STALE_HOST.test(m[1]) || /\.vercel\.app(:\d+)?$/i.test(m[1])));
}

/**
 * A config published from a local or preview admin embeds that machine's
 * origin in its links (localhost, or an ephemeral *.vercel.app host). Stored
 * values are re-resolved against the live origin at read time, with the same
 * path and the live defaults as fallback, so the public page and the QR stay
 * correct for visitors whatever was published where.
 */
function repairStaleLinks(config: SmartQrConfig, live: SmartQrConfig): SmartQrConfig {
  const liveOrigin = live.bookingUrl.replace(/\/fr\/booking$/, "");
  const rewrite = (value: string, fallback: string): string => {
    if (!value || !isStaleUrl(value)) return value;
    const path = value.match(/^https?:\/\/[^/]+(\/.*)?$/i)?.[1] || "";
    return (liveOrigin + path) || fallback;
  };
  return {
    ...config,
    logoUrl: rewrite(config.logoUrl, live.logoUrl),
    instagram: rewrite(config.instagram, ""),
    facebook: rewrite(config.facebook, ""),
    website: rewrite(config.website, ""),
    bookingUrl: rewrite(config.bookingUrl, live.bookingUrl),
    mapsUrl: rewrite(config.mapsUrl, ""),
  };
}

export async function saveSmartQrConfig(config: SmartQrConfig): Promise<SmartQrConfig> {
  const saved = normalizeConfig(config, await baseDefaults());
  await prisma.smartQrConfig.upsert({
    where: { id: 1 },
    create: { id: 1, data: JSON.stringify(saved), publishedAt: new Date() },
    update: { data: JSON.stringify(saved), publishedAt: new Date() },
  });
  return saved;
}

// ---------------------------------------------------------------------------
// QR code generation (PNG / SVG / PDF) — local, no external service
// ---------------------------------------------------------------------------

export async function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });
}

/** High-resolution PNG (2048 px) with a comfortable quiet zone. */
export async function qrPng(url: string): Promise<Buffer> {
  return QRCode.toBuffer(url, {
    type: "png",
    width: 2048,
    margin: 4,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
  });
}

/**
 * Print-ready A5 leaflet: brand name, one line of guidance, the QR code at
 * 80 mm and the permanent URL in a safe white zone.
 */
export async function qrPdf(url: string, brand: string): Promise<Buffer> {
  const PAGE_W = 419.53;
  const QR_MM_TO_PT = 226.77; // 80 mm

  const png = await qrPng(url);
  const doc = new PDFDocument({ size: "A5", margin: 0 });
  const chunks: Buffer[] = [];
  doc.on("data", (c) => chunks.push(c as Buffer));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  doc.fontSize(28).fillColor("#0a0a0a").text(brand, 0, 64, { align: "center", width: PAGE_W });
  doc.fontSize(11.5).fillColor("#666666").text("Scannez pour réserver — Scan to book", 0, 108, {
    align: "center",
    width: PAGE_W,
  });

  const x = (PAGE_W - QR_MM_TO_PT) / 2;
  const y = 168;
  doc.image(png, x, y, { width: QR_MM_TO_PT });

  doc.fillColor("#0a0a0a").fontSize(11.5).text(url.replace(/^https?:\/\//, ""), 0, 420, {
    align: "center",
    width: PAGE_W,
  });
  doc.fontSize(8).fillColor("#999999").text("Scan me", 0, 440, { align: "center", width: PAGE_W });

  doc.end();
  return done;
}

// ---------------------------------------------------------------------------
// Statistics
// ---------------------------------------------------------------------------

export async function getSmartQrStats(): Promise<SmartQrStats> {
  const today = dayKey(0);
  const week = dayKey(6);
  const month = dayKey(29);

  const [
    visitsToday, visitsWeek, visitsMonth, visitsTotal,
    clicksToday, clicksWeek, clicksMonth, clicksTotal,
    visitsByDay, clicksByDay, clicksByButton, clicksByButtonMonth,
  ] = await Promise.all([
    prisma.smartQrVisit.count({ where: { day: today } }),
    prisma.smartQrVisit.count({ where: { day: { gte: week } } }),
    prisma.smartQrVisit.count({ where: { day: { gte: month } } }),
    prisma.smartQrVisit.count(),
    prisma.smartQrClick.count({ where: { day: today } }),
    prisma.smartQrClick.count({ where: { day: { gte: week } } }),
    prisma.smartQrClick.count({ where: { day: { gte: month } } }),
    prisma.smartQrClick.count(),
    prisma.smartQrVisit.groupBy({ by: ["day"], where: { day: { gte: month } }, _count: { _all: true } }),
    prisma.smartQrClick.groupBy({ by: ["day"], where: { day: { gte: month } }, _count: { _all: true } }),
    prisma.smartQrClick.groupBy({ by: ["button"], _count: { _all: true } }),
    prisma.smartQrClick.groupBy({ by: ["button"], where: { day: { gte: month } }, _count: { _all: true } }),
  ]);

  const visitsMap = new Map(visitsByDay.map((r) => [r.day, r._count._all]));
  const clicksMap = new Map(clicksByDay.map((r) => [r.day, r._count._all]));
  const series: SmartQrStats["series"] = [];
  for (let i = 29; i >= 0; i--) {
    const day = dayKey(i);
    series.push({ day, visits: visitsMap.get(day) ?? 0, clicks: clicksMap.get(day) ?? 0 });
  }

  const allClicks = new Map(clicksByButton.map((r) => [r.button, r._count._all]));
  const monthClicks = new Map(clicksByButtonMonth.map((r) => [r.button, r._count._all]));
  const byButton = SMART_QR_BUTTONS.map((key) => ({
    key,
    total: allClicks.get(key) ?? 0,
    month: monthClicks.get(key) ?? 0,
  }));

  return {
    visits: { today: visitsToday, week: visitsWeek, month: visitsMonth, total: visitsTotal },
    clicks: { today: clicksToday, week: clicksWeek, month: clicksMonth, total: clicksTotal },
    byButton,
    series,
  };
}
