"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Car,
  ExternalLink,
  FileText,
  Pencil,
  ReceiptText,
  User,
  Wallet,
  X,
} from "lucide-react";

import { getDict, tApiError, tEnum, type Locale } from "@/i18n";
import { formatDateTime } from "@/lib/utils";
import { AdminPrice } from "@/components/admin/Currency";
import { Button, buttonClass } from "@/components/admin/ui";
import type { AgendaBooking } from "./types";

/**
 * Side panel of a reservation. Everything it shows comes from the agenda's own
 * query, so opening it costs no extra request; the action buttons reuse the
 * existing booking PATCH route and refresh the board once the server answers.
 */
export default function ReservationPanel({
  lang,
  booking,
  onClose,
}: {
  lang: Locale;
  booking: AgendaBooking;
  onClose: () => void;
}) {
  const dict = getDict(lang);
  const t = dict.reservations.panel;
  const agenda = dict.reservations.agenda;
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const closed = booking.status === "REJECTED" || booking.status === "CANCELLED";
  const remaining = Math.max(0, booking.total - booking.paid);
  const paymentLabel =
    booking.paid <= 0
      ? t.payment.unpaid
      : remaining <= 0.001
        ? t.payment.paid
        : t.payment.partial;

  useEffect(() => {
    closeRef.current?.focus();
  }, [booking.id]);

  const apply = async (nextStatus: string) => {
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setStatus(tApiError(dict, data?.code, data) || t.error);
        setBusy(false);
        return;
      }
      // The server re-renders the board, so the bar colour follows the status.
      router.refresh();
      setBusy(false);
    } catch {
      setStatus(t.error);
      setBusy(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[#030609]/60"
        onClick={onClose}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-label={t.title}
        className="fixed inset-y-0 end-0 z-50 flex w-full max-w-[26rem] flex-col border-s border-admin-line bg-admin-surface-elevated shadow-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-admin-line px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-admin-ink">
              {t.title}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-admin-muted-2">
              <span className="font-mono text-admin-gold-ink" dir="ltr">
                {booking.ref}
              </span>
              <span className="rounded-full bg-admin-bg px-1.5 py-0.5">
                {tEnum(dict, "bookingStatus", booking.status)}
              </span>
              <span className="rounded-full bg-admin-bg px-1.5 py-0.5">
                {tEnum(dict, "bookingSource", booking.source)}
              </span>
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-md p-1.5 text-admin-muted hover:bg-admin-bg hover:text-admin-ink"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {status ? (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-admin-danger/30 bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger-ink"
            >
              {status}
            </p>
          ) : null}

          <Section icon={User} title={t.sections.customer}>
            <Row label={t.fields.fullName} value={booking.customerName} />
            <Row label={t.fields.phone} value={booking.customerPhone} dir="ltr" />
            <Row
              label={t.fields.email}
              value={booking.customerEmail}
              fallback={t.notRecorded}
            />
            <Row
              label={t.fields.licence}
              value={booking.licence}
              fallback={t.noCustomerRecord}
            />
            <Row label={t.fields.notes} value={booking.customerNotes} fallback={null} />
          </Section>

          <Section icon={Car} title={t.sections.vehicle}>
            <Row label={agenda.vehicleColumn} value={booking.carLabel} />
            <Row label={t.fields.model} value={booking.carModel} />
            <Row label={t.fields.plate} value={booking.plate} fallback={t.notRecorded} dir="ltr" />
            <Row
              label={t.fields.pickup}
              value={`${formatDateTime(booking.startIso, lang)} · ${booking.pickupLocation}`}
            />
            <Row
              label={t.fields.return}
              value={`${formatDateTime(booking.endIso, lang)} · ${booking.returnLocation}`}
            />
            <Row
              label={t.fields.duration}
              value={agenda.days.replace("{count}", String(booking.days))}
            />
          </Section>

          <Section icon={Wallet} title={t.sections.finance}>
            <Row
              label={t.fields.dailyPrice}
              value={<AdminPrice amount={booking.dailyPrice} lang={lang} />}
            />
            <Row
              label={t.fields.rentalTotal}
              value={<AdminPrice amount={booking.total} lang={lang} />}
              strong
            />
            <Row label={t.fields.deposit} value={<AdminPrice amount={booking.deposit} lang={lang} />} />
            <Row label={t.fields.paid} value={<AdminPrice amount={booking.paid} lang={lang} />} />
            <Row
              label={t.fields.remaining}
              value={<AdminPrice amount={remaining} lang={lang} />}
              tone={remaining <= 0.001 ? "success" : closed ? undefined : "warning"}
            />
            <Row label={t.fields.paymentStatus} value={paymentLabel} />
            {booking.discount > 0 ? (
              <Row label={t.fields.discount} value={<AdminPrice amount={-booking.discount} lang={lang} />} />
            ) : null}
            {booking.extrasTotal > 0 ? (
              <Row label={t.fields.extras} value={<AdminPrice amount={booking.extrasTotal} lang={lang} />} />
            ) : null}
          </Section>

          <Section icon={FileText} title={t.sections.documents}>
            {booking.invoice ? (
              <Link
                href={`/${lang}/admin/invoices/${booking.invoice.id}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-admin-border-strong px-3 py-2 text-xs text-admin-ink hover:border-admin-gold-dark hover:text-admin-gold-ink"
              >
                <span className="flex items-center gap-2">
                  <ReceiptText className="h-3.5 w-3.5 text-admin-gold-ink" aria-hidden />
                  {t.invoice.replace("{number}", booking.invoice.number)}
                </span>
                <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden />
              </Link>
            ) : (
              <p className="text-xs text-admin-muted-2">{t.documentsEmpty}</p>
            )}
            <p className="mt-2 text-[11px] leading-4 text-admin-muted-2">
              {t.agreementNote}
            </p>
          </Section>
        </div>

        <footer className="border-t border-admin-line px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${lang}/admin/bookings/${booking.id}`}
              className={buttonClass("secondary", "sm")}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              {t.actions.edit}
            </Link>
            {booking.status === "PENDING" ? (
              <Button
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={() => apply("CONFIRMED")}
              >
                {t.actions.confirm}
              </Button>
            ) : null}
            {!closed && (
              <>
                <Button
                  variant="navy"
                  size="sm"
                  disabled={busy}
                  onClick={() => apply("COMPLETED")}
                >
                  {t.actions.close}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busy}
                  onClick={() => apply("CANCELLED")}
                >
                  {t.actions.cancel}
                </Button>
              </>
            )}
          </div>
          <p className="mt-2 text-[11px] text-admin-muted-2">
            {t.createdOn.replace(
              "{date}",
              formatDateTime(booking.createdIso, lang)
            )}
          </p>
        </footer>
      </aside>
    </>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof User;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mb-5 last:mb-0">
      <h3 className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-admin-gold-ink">
        <Icon className="h-3.5 w-3.5" aria-hidden />
        {title}
      </h3>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

function Row({
  label,
  value,
  fallback,
  strong,
  tone,
  dir,
}: {
  label: string;
  value: ReactNode;
  fallback?: string | null;
  strong?: boolean;
  tone?: "success" | "warning";
  dir?: "ltr";
}) {
  if (value === null || value === undefined || value === "") {
    if (!fallback) return null;
    return (
      <div className="flex items-start justify-between gap-3 text-xs">
        <span className="text-admin-muted-2">{label}</span>
        <span className="text-admin-muted-2 italic">{fallback}</span>
      </div>
    );
  }
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <span className="shrink-0 text-admin-muted-2">{label}</span>
      <span
        dir={dir}
        className={`text-end break-words ${
          tone === "success"
            ? "text-admin-success-ink"
            : tone === "warning"
              ? "text-admin-gold-ink"
              : strong
                ? "font-semibold text-admin-ink"
                : "text-admin-ink"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
