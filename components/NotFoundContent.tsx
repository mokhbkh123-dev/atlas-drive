"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { defaultLocale, getDict, hasLocale, type Locale } from "@/i18n";

/**
 * 404 body shared by the public site and the admin panel.
 *
 * It is a client component because `not-found.js` receives no props: the
 * segment that threw is already gone, so the language is read back from the
 * URL instead of being passed in.
 */
export default function NotFoundContent({ variant = "public" }: { variant?: "public" | "admin" }) {
  const params = useParams<{ lang?: string }>();
  const raw = params?.lang ?? "";
  const lang: Locale = hasLocale(raw) ? raw : defaultLocale;
  const dict = getDict(lang);
  const t = dict.common.notFound;

  if (variant === "admin") {
    return (
      <div className="rounded-xl border border-admin-line bg-admin-surface px-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-admin-gold">404</p>
        <h1 className="mt-3 text-lg font-semibold text-admin-ink">{t.title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-admin-muted">{t.adminMessage}</p>
        <Link
          href={`/${lang}/admin`}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-admin-gold to-[#b8943a] px-4 py-2 text-sm font-medium text-black"
        >
          {dict.adminLayout.nav.dashboard}
        </Link>
      </div>
    );
  }

  const links = [
    { href: `/${lang}`, label: dict.navbar.home },
    { href: `/${lang}/cars`, label: dict.navbar.cars },
    { href: `/${lang}/booking`, label: dict.navbar.book },
  ];

  return (
    <section className="bg-cream py-16 sm:py-20">
      <div className="container-site text-center">
        <p className="eyebrow eyebrow-center justify-center">404</p>
        <h1 className="heading-display mt-5 text-3xl sm:text-4xl">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">{t.message}</p>
        <nav aria-label={t.title} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-forest/30 bg-forest-soft px-5 py-2.5 text-sm font-medium text-forest-ink transition-colors hover:bg-forest hover:text-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
