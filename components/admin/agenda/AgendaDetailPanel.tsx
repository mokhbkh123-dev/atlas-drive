"use client";

import Link from "next/link";
import {
  Banknote,
  CalendarDays,
  Car,
  ExternalLink,
  Eye,
  FileText,
  Hourglass,
  Pencil,
  Phone,
  Plus,
  User,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { getDict, tEnum, type Locale } from "@/i18n";
import { formatDate, formatTime } from "@/lib/utils";
import { AdminPrice } from "@/components/admin/Currency";
import type { AgendaBooking } from "./types";

const STATUS_TONE: Record<string, string> = {
  PENDING:
    "border border-admin-warning/30 bg-admin-warning/15 text-admin-warning-ink",
  CONFIRMED:
    "border border-admin-success/30 bg-admin-success/12 text-admin-success-ink",
  READY_FOR_PICKUP:
    "border border-admin-success/30 bg-admin-success/12 text-admin-success-ink",
  IN_PROGRESS: "border border-admin-info/30 bg-admin-info/12 text-admin-info-ink",
  COMPLETED:
    "border border-admin-line bg-admin-surface-elevated text-admin-muted",
  CANCELLED:
    "border border-admin-danger/30 bg-admin-danger/12 text-admin-danger-ink",
  REJECTED:
    "border border-admin-danger/30 bg-admin-danger/12 text-admin-danger-ink",
};

const PAYMENT_TONE: Record<string, string> = {
  paid: "border border-admin-success/30 bg-admin-success/12 text-admin-success-ink",
  partial: "border border-admin-warning/30 bg-admin-warning/15 text-admin-warning-ink",
  unpaid: "border border-admin-line bg-admin-surface-elevated text-admin-muted",
  refunded: "border border-admin-info/30 bg-admin-info/12 text-admin-info-ink",
};

export default function AgendaDetailPanel({
  lang,
  booking,
  variant,
  canContracts,
  onClose,
}: {
  lang: Locale;
  booking: AgendaBooking;
  variant: "panel" | "drawer";
  canContracts: boolean;
  onClose: () => void;
}) {
  const dict = getDict(lang);
  const t = dict.reservations.agenda.detail;
  const contractClosable =
    booking.status !== "CANCELLED" && booking.status !== "REJECTED";
  const canGenerate = canContracts && !booking.contract && contractClosable;

  const card = (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)]">
      <header className="flex items-center justify-between gap-2 border-b border-admin-line px-4 py-2.5">
        <h2 className="truncate text-[14px] font-bold text-admin-ink">{t.title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="rounded-md p-1.5 text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-admin-gold/25 bg-admin-gold-soft px-3 py-2">
          <span
            className="font-mono text-[11.5px] font-bold tracking-tight text-admin-gold-ink"
            dir="ltr"
          >
            {booking.ref}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
              STATUS_TONE[booking.status] ?? STATUS_TONE.COMPLETED
            }`}
          >
            {tEnum(dict, "bookingStatus", booking.status)}
          </span>
        </div>

        <dl className="mt-2 divide-y divide-admin-line/60">
          <Row icon={User} label={t.client}>
            {booking.customerName || (
              <span className="text-admin-muted-2 italic">{t.noClient}</span>
            )}
          </Row>
          <Row icon={Phone} label={t.phone} dir="ltr">
            {booking.customerPhone || (
              <span className="text-admin-muted-2 italic">{t.noPhone}</span>
            )}
          </Row>
          <Row icon={Car} label={t.vehicle}>
            {booking.carModel}
            <span className="mt-0.5 block text-[10.5px] text-admin-muted-2" dir="ltr">
              {booking.plate || t.noPlate}
            </span>
          </Row>
          <Row icon={CalendarDays} label={t.period}>
            <span dir="ltr">
              {formatDate(booking.startIso, lang)} → {formatDate(booking.endIso, lang)}
            </span>
            <span className="mt-0.5 block text-[10.5px] text-admin-muted-2" dir="ltr">
              {formatTime(booking.startIso, lang)} → {formatTime(booking.endIso, lang)}
            </span>
          </Row>
          <Row icon={Hourglass} label={t.duration}>
            {(booking.days > 1 ? t.days : t.day).replace(
              "{count}",
              String(booking.days)
            )}
          </Row>
          <Row icon={Banknote} label={t.amount} strong>
            <AdminPrice amount={booking.total} lang={lang} />
          </Row>
          <Row icon={Banknote} label={t.payment}>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                PAYMENT_TONE[booking.payment] ?? PAYMENT_TONE.unpaid
              }`}
            >
              {t.paymentState[booking.payment]}
            </span>
          </Row>
          <Row icon={FileText} label={t.contract}>
            {booking.contract ? (
              <Link
                href={`/${lang}/admin/contracts/${booking.contract.id}`}
                className="inline-flex items-center gap-1 font-semibold text-admin-info-ink hover:underline"
                dir="ltr"
              >
                {booking.contract.number}
                <ExternalLink className="h-3 w-3" aria-hidden />
              </Link>
            ) : (
              <span className="text-admin-muted-2 italic">{t.noContract}</span>
            )}
          </Row>
        </dl>
      </div>

      <footer className="space-y-2 border-t border-admin-line px-4 py-3">
        <Link
          href={`/${lang}/admin/bookings/${booking.id}`}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] text-[12px] font-bold text-[#17191c] shadow-[0_10px_24px_-14px_rgba(212,161,31,0.9)] transition-transform hover:-translate-y-px"
        >
          <Eye className="h-4 w-4" aria-hidden />
          {t.viewBooking}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/${lang}/admin/bookings/${booking.id}`}
            className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-admin-border-strong bg-admin-surface px-2 py-1.5 text-[10.5px] font-semibold leading-[13px] text-admin-ink transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="text-center">{t.editBooking}</span>
          </Link>
          {booking.contract ? (
            <Link
              href={`/${lang}/admin/contracts/${booking.contract.id}`}
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-admin-gold-dark bg-admin-gold-soft px-2 py-1.5 text-[10.5px] font-semibold leading-[13px] text-admin-gold-ink transition-colors hover:border-admin-gold-dark"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="text-center">{t.viewContract}</span>
            </Link>
          ) : canGenerate ? (
            <Link
              href={`/${lang}/admin/contracts/new`}
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-admin-gold-dark bg-admin-gold-soft px-2 py-1.5 text-[10.5px] font-semibold leading-[13px] text-admin-gold-ink transition-colors hover:border-admin-gold-dark"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="text-center">{t.generateContract}</span>
            </Link>
          ) : (
            <span className="inline-flex min-h-8 items-center justify-center rounded-lg border border-dashed border-admin-line px-2 py-1.5 text-center text-[10.5px] leading-[13px] text-admin-muted-2">
              {t.noContract}
            </span>
          )}
        </div>
      </footer>
    </section>
  );

  if (variant === "panel") {
    return (
      <aside data-agenda-panel className="hidden w-[clamp(288px,23vw,356px)] shrink-0 flex-col self-stretch dash:flex">
        {card}
      </aside>
    );
  }

  return (
    <div data-agenda-drawer className="fixed inset-0 z-50 flex dash:hidden">
      <div
        className="absolute inset-0 bg-[#030609]/60"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="absolute inset-y-0 end-0 w-[min(22rem,94vw)] p-2"
      >
        {card}
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  strong,
  dir,
  children,
}: {
  icon: LucideIcon;
  label: string;
  strong?: boolean;
  dir?: "ltr";
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 py-[7px] text-[11.5px] leading-4">
      <dt className="flex w-[86px] shrink-0 items-center gap-1.5 text-admin-muted-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-admin-gold-ink/80" aria-hidden />
        <span className="truncate">{label}</span>
      </dt>
      <dd
        dir={dir}
        className={`min-w-0 flex-1 break-words ${
          strong ? "text-[12.5px] font-bold text-admin-ink" : "text-admin-ink"
        }`}
      >
        {children}
      </dd>
    </div>
  );
}
