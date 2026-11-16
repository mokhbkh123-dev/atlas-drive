"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Mail, Menu, X } from "lucide-react";

import LanguageSwitcher, { CompactLanguageSwitcher } from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { getDict, type Locale } from "@/i18n";

const navKeys = ["home", "cars", "destinations", "about", "contact"] as const;

const navHrefs: Record<(typeof navKeys)[number], string> = {
  home: "",
  cars: "/cars",
  destinations: "/destinations",
  about: "/about",
  contact: "/contact",
};

export default function Navbar({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  const dict = getDict(lang);
  const [open, setOpen] = useState(false);

  // Current path without the /xx locale prefix.
  const pathWithoutLocale = pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, "") || "/";

  const navItems = navKeys.map((key) => ({
    href: `/${lang}${navHrefs[key]}`,
    label: dict.navbar[key],
    active: pathWithoutLocale === (navHrefs[key] || "/"),
  }));

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="site-header sticky inset-x-0 top-0 z-50 border-b border-white/10 bg-header shadow-[0_14px_32px_-30px_rgba(0,0,0,0.9)]">
      <nav
        aria-label="Main navigation"
        className="container-site relative flex h-16 items-center justify-between gap-4 sm:h-[72px]"
      >
        <Link href={`/${lang}`} aria-label="GESTCAR" className="flex shrink-0 items-center">
          <img
            src="/brand/gestcar-logo.png"
            alt="GESTCAR"
            width={196}
            height={100}
            decoding="async"
            className="h-9 w-auto sm:h-[52px]"
          />
        </Link>

        <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 lg:flex xl:gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`group flex h-[72px] items-center whitespace-nowrap text-[13px] font-medium tracking-[0.01em] transition-colors ${
                item.active ? "text-white" : "text-white/70 hover:text-white"
              }`}
            >
              <span className="relative py-1.5">
                {item.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 h-[2px] origin-center rounded-full bg-bronze-light transition-transform duration-200 ${
                    item.active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <CompactLanguageSwitcher lang={lang} />

          <div className="hidden sm:block">
            <LanguageSwitcher lang={lang} />
          </div>

          <div className="hidden md:block">
            <ThemeToggle lang={lang} />
          </div>

          <Link
            href={`/${lang}/booking`}
            className="group inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-bronze px-2.5 text-[10px] font-bold uppercase tracking-[0.04em] text-bronze-foreground shadow-[0_8px_20px_-14px_rgba(198,155,69,0.9)] transition-colors hover:bg-bronze-light sm:h-[38px] sm:gap-1.5 sm:px-4 sm:text-[12px] sm:tracking-[0.06em]"
          >
            {dict.navbar.book}
            <ArrowUpRight
              className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:inline-block rtl:-scale-x-100"
              aria-hidden
            />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? dict.navbar.close : dict.navbar.menu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:border-bronze-light hover:text-bronze-light lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>
      </header>

      {/* Outside the header so position: fixed is not trapped by the bar. */}
      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={dict.navbar.menu}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-forest-deep sm:top-[72px] lg:hidden"
        >
          <div className="container-site flex min-h-full flex-col py-6">
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {navItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex min-h-16 items-center gap-4 border-b border-white/10 text-lg font-medium transition-colors ${
                    item.active ? "text-bronze-light" : "text-white/85 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden
                    className="text-[10px] font-bold tracking-[0.18em] text-white/35"
                  >
                    0{index + 1}
                  </span>
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="ms-auto h-4 w-4 text-white/30 rtl:-scale-x-100"
                    aria-hidden
                  />
                </Link>
              ))}
            </nav>

            <div className="mt-7 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">
                  {dict.common.switchLanguage}
                </p>
                <LanguageSwitcher lang={lang} />
              </div>
              <ThemeToggle lang={lang} />
            </div>

            <div className="mt-auto space-y-3 pt-8">
              <Link
                href={`/${lang}/booking`}
                onClick={() => setOpen(false)}
                className="btn-primary w-full"
              >
                {dict.navbar.book}
                <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
              </Link>
              <a
                href="mailto:contact@atlasdrive.ma"
                className="flex min-h-11 items-center justify-center gap-2 text-sm text-white/55 transition-colors hover:text-bronze-light"
              >
                <Mail className="h-4 w-4" aria-hidden />
                contact@atlasdrive.ma
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
