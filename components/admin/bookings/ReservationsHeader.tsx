import Link from "next/link";
import { Plus } from "lucide-react";

import { getDict, type Locale } from "@/i18n";

/**
 * Compact page banner: title and subtitle on the left, the Moroccan panorama
 * the dashboard uses, and the real creation shortcut on the right.
 */
export default function ReservationsHeader({ lang }: { lang: Locale }) {
  const t = getDict(lang).reservations.management;

  return (
    <section className="flex flex-wrap items-center gap-4">
      <div className="min-w-0 flex-1 basis-64">
        <h1 className="truncate text-[clamp(22px,1.65vw,28px)] font-bold leading-tight tracking-tight text-admin-ink">
          {t.title}
        </h1>
        <p className="mt-1 text-[12.5px] leading-5 text-admin-muted">
          {t.subtitle}
        </p>
      </div>

      <div className="relative hidden h-[clamp(96px,6.4vw,114px)] w-[clamp(280px,33vw,520px)] shrink-0 overflow-hidden rounded-2xl border border-admin-line shadow-[var(--admin-shadow-card)] md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/admin/welcome-banner-wide.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[72%_60%] dark:opacity-75"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--admin-bg)_0%,rgba(247,248,250,0)_30%)] rtl:bg-[linear-gradient(270deg,var(--admin-bg)_0%,rgba(247,248,250,0)_30%)] dark:bg-[linear-gradient(90deg,#0c1014_0%,rgba(12,16,20,0)_34%)] dark:rtl:bg-[linear-gradient(270deg,#0c1014_0%,rgba(12,16,20,0)_34%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[linear-gradient(90deg,#f7d97d,#d4a11f_60%,transparent)]" />
      </div>

      <Link
        href={`/${lang}/admin/bookings/new`}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] px-4 text-[12.5px] font-bold text-[#17191c] shadow-[0_10px_24px_-12px_rgba(212,161,31,0.9)] transition-transform hover:-translate-y-0.5"
      >
        <Plus className="h-4 w-4" aria-hidden />
        {t.cta}
      </Link>
    </section>
  );
}
