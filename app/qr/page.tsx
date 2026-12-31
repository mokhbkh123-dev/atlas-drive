import { headers } from "next/headers";

import { hasLocale, type Locale } from "@/i18n";
import { getSmartQrConfig } from "@/lib/smart-qr";
import QrPageClient from "./QrPageClient";

export const dynamic = "force-dynamic";

/** Explicit ?lang= wins, then the browser's Accept-Language, then French. */
function pickLanguage(param: string | undefined, acceptLanguage: string | null): Locale {
  if (param && hasLocale(param)) return param as Locale;
  const header = (acceptLanguage || "").toLowerCase();
  if (header.includes("ar")) return "ar";
  if (header.includes("en")) return "en";
  return "fr";
}

export default async function SmartQrPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const sp = await searchParams;
  const h = await headers();
  const lang = pickLanguage(sp.lang, h.get("accept-language"));
  const config = await getSmartQrConfig();

  return <QrPageClient config={config} initialLang={lang} />;
}
