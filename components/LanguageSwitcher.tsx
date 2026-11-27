"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";

import { getDict, locales, type Locale } from "@/i18n";
import { persistLocalePreference } from "@/lib/locale-preference";

const languageCodes: Record<Locale, string> = {
  fr: "FR",
  en: "EN",
  ar: "AR",
};

const languageNames: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ar: "العربية",
};

/** Compact `FR | EN | AR` switch used in the header and the mobile drawer. */
export default function LanguageSwitcher({
  lang,
  tone = "dark",
  size = "md",
}: {
  lang: Locale;
  /** `dark` sits on the green header, `light` on a cream surface. */
  tone?: "dark" | "light";
  /** `lg` enlarges the pill on the desktop header from 1280px up. */
  size?: "md" | "lg";
}) {
  // Reading the query string bails out to client rendering up to the nearest
  // boundary; the fallback is the identical markup minus the query.
  return (
    <Suspense fallback={<Switcher lang={lang} tone={tone} size={size} query="" />}>
      <QueryAwareSwitcher lang={lang} tone={tone} size={size} />
    </Suspense>
  );
}

function QueryAwareSwitcher({
  lang,
  tone,
  size,
}: {
  lang: Locale;
  tone?: "dark" | "light";
  size?: "md" | "lg";
}) {
  const searchParams = useSearchParams();
  const serialized = searchParams?.toString() ?? "";
  return (
    <Switcher lang={lang} tone={tone} size={size} query={serialized ? `?${serialized}` : ""} />
  );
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
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "") || "/";
  const base = pathWithoutLocale === "/" ? "" : pathWithoutLocale;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: Locale) {
    setOpen(false);
    if (next === lang) return;
    persistLocalePreference(next);
    router.push(`/${next}${base}${query}`);
  }

  return (
    <div ref={wrapperRef} className="relative header-language-compact sm:hidden md:block lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={dict.common.switchLanguage}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/[0.06] px-2 text-white transition-colors hover:border-bronze-light/60 focus:outline-none focus-visible:border-bronze-light"
      >
        <Globe className="h-3.5 w-3.5 text-white/60" aria-hidden />
        <span className="text-[10.5px] font-bold uppercase tracking-[0.08em]">
          {languageCodes[lang]}
        </span>
        <ChevronDown
          className={`h-3 w-3 text-white/50 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={dict.common.switchLanguage}
          className="absolute end-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-xl border border-bronze/30 bg-header p-1 shadow-[0_22px_48px_-18px_rgba(0,0,0,0.85)]"
        >
          {locales.map((locale) => {
            const active = locale === lang;
            return (
              <button
                key={locale}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={locale}
                onClick={() => choose(locale)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[12px] transition-colors ${
                  active
                    ? "bg-bronze/15 text-bronze-light"
                    : "text-white/80 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <span className="w-6 shrink-0 text-[10.5px] font-bold uppercase tracking-[0.08em] text-white/45">
                  {languageCodes[locale]}
                </span>
                <span className="flex-1 truncate font-medium">{languageNames[locale]}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-bronze-light" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Switcher({
  lang,
  tone = "dark",
  size = "md",
  query,
}: {
  lang: Locale;
  tone?: "dark" | "light";
  size?: "md" | "lg";
  query: string;
}) {
  const pathname = usePathname();
  const dict = getDict(lang);

  // Current path without the /xx locale prefix.
  const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "") || "/";
  const base = pathWithoutLocale === "/" ? "" : pathWithoutLocale;

  const onBar = tone === "dark";
  const large = size === "lg";

  return (
    <nav
      aria-label={dict.common.switchLanguage}
      role="group"
      className={`flex w-fit items-center gap-0.5 rounded-full border p-0.5 ${
        large ? "xl:gap-1" : ""
      } ${onBar ? "border-white/20 bg-white/[0.06]" : "border-line bg-cream-2"}`}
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
            onClick={() => persistLocalePreference(locale)}
            className={`flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
              large ? "xl:min-h-9 xl:min-w-10 xl:px-2.5 xl:text-[12px]" : ""
            } ${
              active
                ? onBar
                  ? `bg-bronze text-bronze-foreground${large ? " xl:bg-[#F2B94B] xl:text-[#061B33]" : ""}`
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
