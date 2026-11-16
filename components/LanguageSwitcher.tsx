"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChevronDown, Globe } from "lucide-react";

import { getDict, locales, type Locale } from "@/i18n";

const languageCodes: Record<Locale, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR",
};

/** Remember the visitor's language choice for future visits (read by proxy.ts). */
function persistLocale(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000`;
}

/** Compact `FR | EN | AR` switch used in the header and the mobile drawer. */
export default function LanguageSwitcher({
  lang,
  tone = "dark",
}: {
  lang: Locale;
  /** `dark` sits on the green header, `light` on a cream surface. */
  tone?: "dark" | "light";
}) {
  // Reading the query string bails out to client rendering up to the nearest
  // boundary; the fallback is the identical markup minus the query.
  return (
    <Suspense fallback={<Switcher lang={lang} tone={tone} query="" />}>
      <QueryAwareSwitcher lang={lang} tone={tone} />
    </Suspense>
  );
}

function QueryAwareSwitcher({ lang, tone }: { lang: Locale; tone?: "dark" | "light" }) {
  const searchParams = useSearchParams();
  const serialized = searchParams?.toString() ?? "";
  return <Switcher lang={lang} tone={tone} query={serialized ? `?${serialized}` : ""} />;
}

/** Select-sized language control for the compact mobile header. */
export function CompactLanguageSwitcher({ lang }: { lang: Locale }) {
  return (
    <Suspense fallback={<CompactSwitcher lang={lang} query="" />}>
      <QueryAwareCompactSwitcher lang={lang} />
    </Suspense>
  );
}

function QueryAwareCompactSwitcher({ lang }: { lang: Locale }) {
  const searchParams = useSearchParams();
  const serialized = searchParams?.toString() ?? "";
  return <CompactSwitcher lang={lang} query={serialized ? `?${serialized}` : ""} />;
}

function CompactSwitcher({ lang, query }: { lang: Locale; query: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const dict = getDict(lang);

  const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "") || "/";
  const base = pathWithoutLocale === "/" ? "" : pathWithoutLocale;

  return (
    <label className="relative inline-flex h-8 items-center rounded-lg border border-white/20 bg-white/[0.06] ps-2 pe-4 text-white sm:hidden">
      <Globe className="h-3.5 w-3.5 text-white/60" aria-hidden />
      <select
        value={lang}
        aria-label={dict.common.switchLanguage}
        onChange={(event) => {
          const next = event.target.value as Locale;
          persistLocale(next);
          router.push(`/${next}${base}${query}`);
        }}
        className="appearance-none bg-transparent ps-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white focus:outline-none"
      >
        {locales.map((locale) => (
          <option key={locale} value={locale} className="bg-white font-semibold text-ink">
            {languageCodes[locale]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-1 h-3 w-3 text-white/50" aria-hidden />
    </label>
  );
}

function Switcher({
  lang,
  tone = "dark",
  query,
}: {
  lang: Locale;
  tone?: "dark" | "light";
  query: string;
}) {
  const pathname = usePathname();
  const dict = getDict(lang);

  // Current path without the /xx locale prefix.
  const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "") || "/";
  const base = pathWithoutLocale === "/" ? "" : pathWithoutLocale;

  const onBar = tone === "dark";

  return (
    <nav
      aria-label={dict.common.switchLanguage}
      role="group"
      className={`flex w-fit items-center gap-0.5 rounded-full border p-0.5 ${
        onBar ? "border-white/20 bg-white/[0.06]" : "border-line bg-cream-2"
      }`}
    >
      {locales.map((locale) => {
        const active = locale === lang;
        return (
          <Link
            key={locale}
            href={`/${locale}${base}${query}`}
            hrefLang={locale}
            lang={locale}
            aria-current={active ? "true" : undefined}
            onClick={() => persistLocale(locale)}
            className={`flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
              active
                ? onBar
                  ? "bg-bronze text-bronze-foreground"
                  : "bg-forest text-white"
                : onBar
                  ? "text-white/60 hover:text-white"
                  : "text-muted hover:text-ink"
            }`}
          >
            {languageCodes[locale]}
          </Link>
        );
      })}
    </nav>
  );
}
