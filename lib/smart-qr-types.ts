/**
 * Smart QR — shared types and pure helpers.
 *
 * This module has no server dependency so the public page, the admin editor
 * and the API routes all speak the same shapes. Database access, defaults
 * resolution and validation live in lib/smart-qr.ts (server-only).
 */

export const SMART_QR_BUTTONS = [
  "book",
  "call",
  "whatsapp",
  "instagram",
  "facebook",
  "website",
  "location",
  "saveContact",
] as const;

export type SmartQrButtonKey = (typeof SMART_QR_BUTTONS)[number];

export const SMART_QR_LOCALES = ["fr", "en", "ar"] as const;
export type SmartQrLocale = (typeof SMART_QR_LOCALES)[number];

export type SmartQrColors = {
  background: string;
  surface: string;
  text: string;
  accent: string;
  accentText: string;
};

export type SmartQrButtonState = {
  key: SmartQrButtonKey;
  enabled: boolean;
};

export type SmartQrConfig = {
  brandName: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  website: string;
  bookingUrl: string;
  mapsUrl: string;
  address: string;
  colors: SmartQrColors;
  buttons: SmartQrButtonState[];
  welcome: Record<SmartQrLocale, string>;
};

export const DEFAULT_COLORS: SmartQrColors = {
  background: "#050505",
  surface: "#121214",
  text: "#f5f2ea",
  accent: "#e8b54f",
  accentText: "#0a0a0a",
};

export const DEFAULT_LOGO_URL = "/brand/number-cars-logo.png";

export const DEFAULT_WELCOME: Record<SmartQrLocale, string> = {
  fr: [
    "Bienvenue chez NumberCars !",
    "Votre voyage commence avec nous. Explorez le Maroc avec confort, liberté et confiance.",
    "Merci d'avoir choisi NumberCars. Nous serons ravis de vous accueillir !",
    "Roulez en toute confiance. Explorez sans limites.",
  ].join("\n\n"),
  en: [
    "Welcome to NumberCars!",
    "Your journey starts with us. Explore Morocco with comfort, freedom and confidence.",
    "Thank you for choosing NumberCars. We look forward to welcoming you!",
    "Drive with confidence. Explore without limits.",
  ].join("\n\n"),
  ar: [
    "مرحبًا بكم في NumberCars!",
    "رحلتكم تبدأ معنا. استكشفوا المغرب بكل راحة وحرية وثقة.",
    "شكرًا لاختياركم NumberCars. يسعدنا أن نرحب بكم!",
    "قودوا بثقة. اكتشفوا بلا حدود.",
  ].join("\n\n"),
};

export const DEFAULT_BUTTONS: SmartQrButtonState[] = SMART_QR_BUTTONS.map((key) => ({
  key,
  enabled: true,
}));

/** Labels rendered on the public page, one set per language. */
export const QR_BUTTON_LABELS: Record<SmartQrLocale, Record<SmartQrButtonKey, string>> = {
  en: {
    book: "Book your car",
    call: "Call us",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    facebook: "Facebook",
    website: "Official website",
    location: "Location",
    saveContact: "Save contact",
  },
  fr: {
    book: "Réserver une voiture",
    call: "Appelez-nous",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    facebook: "Facebook",
    website: "Site officiel",
    location: "Localisation",
    saveContact: "Enregistrer le contact",
  },
  ar: {
    book: "احجز سيارتك",
    call: "اتصل بنا",
    whatsapp: "واتساب",
    instagram: "إنستغرام",
    facebook: "فيسبوك",
    website: "الموقع الرسمي",
    location: "الموقع",
    saveContact: "حفظ جهة الاتصال",
  },
};

export const QR_PAGE_STRINGS: Record<
  SmartQrLocale,
  { langLabel: string; dir: "ltr" | "rtl" }
> = {
  fr: { langLabel: "Langue", dir: "ltr" },
  en: { langLabel: "Language", dir: "ltr" },
  ar: { langLabel: "اللغة", dir: "rtl" },
};

/** Digits-only WhatsApp target, e.g. "212600000000". */
export function whatsappNumber(config: Pick<SmartQrConfig, "whatsapp">): string {
  return config.whatsapp.replace(/[^0-9]/g, "");
}

/** True when the button has a usable target and can be rendered. */
export function buttonHasTarget(config: SmartQrConfig, key: SmartQrButtonKey): boolean {
  switch (key) {
    case "book":
      return Boolean(config.bookingUrl);
    case "call":
      return Boolean(config.phone);
    case "whatsapp":
      return Boolean(whatsappNumber(config));
    case "instagram":
      return Boolean(config.instagram);
    case "facebook":
      return Boolean(config.facebook);
    case "website":
      return Boolean(config.website);
    case "location":
      return Boolean(config.mapsUrl);
    case "saveContact":
      return true;
  }
}

function vcardEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/([;,])/g, "\\$1")
    .replace(/\r?\n/g, "\\n");
}

/** vCard 3.0 payload served by the "Save contact" button. */
export function buildVCard(config: SmartQrConfig): string {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${vcardEscape(config.brandName)}`, `ORG:${vcardEscape(config.brandName)}`];
  if (config.phone) lines.push(`TEL;TYPE=WORK,VOICE:${config.phone.replace(/[^0-9+]/g, "")}`);
  const wa = whatsappNumber(config);
  if (wa) lines.push(`TEL;TYPE=CELL:${wa}`);
  if (config.website) lines.push(`URL:${config.website}`);
  if (config.mapsUrl) lines.push(`URL;TYPE=maps:${config.mapsUrl}`);
  if (config.address) lines.push(`ADR;TYPE=WORK:;;${vcardEscape(config.address)};;;;`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export type SmartQrStats = {
  visits: { today: number; week: number; month: number; total: number };
  clicks: { today: number; week: number; month: number; total: number };
  byButton: { key: SmartQrButtonKey; total: number; month: number }[];
  series: { day: string; visits: number; clicks: number }[];
};
