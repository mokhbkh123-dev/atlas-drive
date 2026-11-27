"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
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

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <header className={`site-header sticky inset-x-0 top-0 z-50 border-b border-white/10 bg-[rgba(6,27,51,0.88)] backdrop-blur-[10px] shadow-[0_14px_32px_-30px_rgba(0,0,0,0.9)] lg:border-b-0 lg:bg-[#061B35] ${pathWithoutLocale === "/" ? "gestcar-home-header" : ""}`}>
      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex h-[60px] w-full max-w-[80rem] items-center justify-between gap-2 px-4 min-[375px]:gap-4 sm:h-[72px] sm:px-6 lg:h-[85px] lg:max-w-none lg:justify-start lg:px-8"
      >
        <Link
          href={`/${lang}`}
          aria-label="GESTCAR"
          className="flex shrink-0 items-center"
        >
          <img
            src="/brand/gestcar-logo.png"
            alt="GESTCAR"
            width={1758}
            height={895}
            decoding="async"
            className="h-8 w-auto min-[375px]:h-9 sm:h-[52px] lg:h-[60px] xl:h-[66px] 3xl:h-[70px]"
          />
        </Link>

        <div className="header-desktop-nav hidden items-center gap-x-3 md:flex lg:gap-x-5 xl:gap-x-7">
          {navItems.map((item, index) => (
            <Fragment key={item.href}>
              {index > 0 && (
                <span aria-hidden className="h-3.5 w-px shrink-0 bg-white/20 3xl:h-4" />
              )}
              <Link
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`group flex h-[72px] items-center whitespace-nowrap text-[13px] font-semibold tracking-[0.01em] transition-colors lg:h-[85px] lg:text-[13px] xl:text-[14px] 3xl:text-[17px] ${
                  item.active ? "text-white" : "text-[#AAB4C4] hover:text-white"
                }`}
              >
                <span className="relative py-1.5">
                  {item.label}
                  <span
                    aria-hidden
                    className={`absolute inset-x-0 bottom-0 h-[2.5px] origin-center rounded-full bg-[#F2B94B] transition-transform duration-200 ${
                      item.active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </span>
              </Link>
            </Fragment>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 lg:ms-auto lg:gap-3 xl:gap-2.5">
          <div className="md:hidden">
            <ThemeToggle lang={lang} compact />
          </div>

          <CompactLanguageSwitcher lang={lang} />

          <div className="header-language-full hidden sm:block md:hidden lg:block">
            <LanguageSwitcher lang={lang} size="lg" />
          </div>

          <div className="header-theme hidden md:block">
            <ThemeToggle lang={lang} large />
          </div>

          <Link
            href={`/${lang}/booking`}
            className="header-booking group inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#F2B94B] px-1.5 min-[375px]:px-2.5 text-[10px] font-bold uppercase tracking-[0.04em] text-[#061B33] shadow-[0_8px_20px_-14px_rgba(232,181,79,0.9)] transition-colors hover:bg-[#F8C266] sm:h-[38px] sm:gap-1.5 sm:px-4 sm:text-[12px] sm:tracking-[0.06em]"
          >
            {dict.navbar.book}
            <ArrowUpRight
              className="hidden h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:inline-block xl:h-4 xl:w-4 rtl:-scale-x-100"
              aria-hidden
            />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? dict.navbar.close : dict.navbar.menu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:border-bronze-light hover:text-bronze-light md:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {/* Navy swell under the logo with the gold hairline continuing straight
          across the rest of the bar. Width ends before the first menu item. */}
      <div aria-hidden className="hdr-rule hidden" />
      <svg
        aria-hidden
        viewBox="0 0 290 46"
        preserveAspectRatio="none"
        className="hdr-curve hidden"
      >
        <path
          d="M0 0 L0 1 C 32 3, 58 26, 105 38 C 135 45, 168 44, 195 36 C 225 27, 255 4, 290 1 L290 0 Z"
          fill="#061B35"
        />
        <path
          d="M0 1 C 32 3, 58 26, 105 38 C 135 45, 168 44, 195 36 C 225 27, 255 4, 290 1"
          fill="none"
          stroke="#E8B54F"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      </header>

      {/* Outside the header so position: fixed is not trapped by the bar. */}
      {open && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label={dict.navbar.menu}
          className="fixed inset-x-0 bottom-0 top-[60px] z-40 overflow-y-auto bg-forest-deep sm:top-[72px] md:hidden"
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
