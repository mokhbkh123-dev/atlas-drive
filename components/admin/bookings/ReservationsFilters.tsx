"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, Funnel, RotateCcw, UserRound } from "lucide-react";

import { getDict, tEnum, type Locale } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { buttonClass } from "@/components/admin/ui";
import type { ReservationTab } from "./ReservationTabs";

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
] as const;

const FIELD =
  "flex min-w-0 flex-col gap-0.5 rounded-lg border border-admin-border-strong bg-admin-surface-elevated px-3 py-2 transition-colors focus-within:border-admin-gold-dark focus-within:ring-2 focus-within:ring-admin-gold-dark";

const CONTROL =
  "w-full appearance-none bg-transparent text-[12.5px] font-medium text-admin-ink outline-none placeholder:font-normal placeholder:text-admin-muted-2";

export default function ReservationsFilters({
  lang,
  tab,
  values,
  cars,
  clients,
}: {
  lang: Locale;
  tab: Extract<ReservationTab, "list" | "vehicles">;
  values: { from: string; to: string; carId: string; client: string; status: string };
  cars: { id: string; label: string }[];
  clients: string[];
}) {
  const dict = getDict(lang);
  const t = dict.reservations.management.filters;
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);
  const periodRef = useRef<HTMLDivElement>(null);
  const [periodOpen, setPeriodOpen] = useState(false);

  useEffect(() => {
    if (!periodOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!periodRef.current?.contains(event.target as Node)) setPeriodOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPeriodOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [periodOpen]);

  // One compact control like the other filters: the two real date inputs live
  // in the panel so a range is still possible, without an empty date box.
  const periodSummary =
    values.from && values.to
      ? `${formatDate(values.from, lang)} → ${formatDate(values.to, lang)}`
      : values.from
        ? `${t.from} ${formatDate(values.from, lang)}`
        : values.to
          ? `${t.to} ${formatDate(values.to, lang)}`
          : t.allDates;

  // A client-side navigation keeps the panel mounted: no full document
  // reload, and the server re-renders only the list.
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPeriodOpen(false);
    const data = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const name of ["from", "to", "carId", "client", "status"]) {
      const value = String(data.get(name) ?? "").trim();
      if (value) params.set(name, value);
    }
    params.set("tab", tab);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      className="flex flex-wrap items-stretch gap-2 rounded-xl border border-admin-line bg-admin-surface p-3 shadow-[var(--admin-shadow-card)]"
    >
      <input type="hidden" name="tab" value={tab} />

      <div ref={periodRef} className={`${FIELD} relative min-w-[240px] flex-[1.5]`}>
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-admin-muted-2">
          <CalendarDays className="h-3 w-3" aria-hidden />
          {t.period}
        </span>
        <button
          type="button"
          onClick={() => setPeriodOpen((open) => !open)}
          aria-expanded={periodOpen}
          aria-haspopup="dialog"
          className="flex w-full items-center justify-between gap-2 text-start text-[12.5px] font-medium text-admin-ink"
        >
          <span className="truncate">{periodSummary}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-admin-muted-2 transition-transform ${
              periodOpen ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
        {periodOpen ? (
          <div
            role="dialog"
            aria-label={t.period}
            className="absolute start-0 top-[calc(100%+6px)] z-30 w-64 rounded-xl border border-admin-line bg-admin-surface p-3 shadow-xl"
          >
            <label className="flex flex-col gap-1 text-[11px] font-medium text-admin-muted">
              {t.from}
              <input
                key={`from-${values.from}`}
                type="date"
                name="from"
                defaultValue={values.from}
                className="h-9 rounded-lg border border-admin-border-strong bg-admin-surface-elevated px-2 text-[12.5px] text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark"
              />
            </label>
            <label className="mt-2 flex flex-col gap-1 text-[11px] font-medium text-admin-muted">
              {t.to}
              <input
                key={`to-${values.to}`}
                type="date"
                name="to"
                defaultValue={values.to}
                className="h-9 rounded-lg border border-admin-border-strong bg-admin-surface-elevated px-2 text-[12.5px] text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark"
              />
            </label>
            <p className="mt-2 text-[10.5px] leading-4 text-admin-muted-2">{t.periodHint}</p>
          </div>
        ) : (
          <>
            {/* The panel is closed, but the range must still submit with Filtrer. */}
            <input type="hidden" name="from" value={values.from} />
            <input type="hidden" name="to" value={values.to} />
          </>
        )}
      </div>

      <label className={`${FIELD} min-w-[150px] flex-1`}>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.vehicle}
        </span>
        <span className="relative flex items-center">
          <select
            key={`car-${values.carId}`}
            name="carId"
            defaultValue={values.carId}
            className={`${CONTROL} pe-5`}
          >
            <option value="">{t.allVehicles}</option>
            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-0 h-3.5 w-3.5 text-admin-muted-2"
            aria-hidden
          />
        </span>
      </label>

      <label className={`${FIELD} min-w-[150px] flex-1`}>
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-admin-muted-2">
          <UserRound className="h-3 w-3" aria-hidden />
          {t.client}
        </span>
        <span className="relative flex items-center">
          <input
            key={`client-${values.client}`}
            type="search"
            name="client"
            list="reservation-client-options"
            maxLength={60}
            defaultValue={values.client}
            placeholder={t.allClients}
            className={`${CONTROL} pe-4`}
          />
          <datalist id="reservation-client-options">
            {clients.map((client) => (
              <option key={client} value={client} />
            ))}
          </datalist>
          <ChevronDown
            className="pointer-events-none absolute end-0 h-3.5 w-3.5 text-admin-muted-2"
            aria-hidden
          />
        </span>
      </label>

      <label className={`${FIELD} min-w-[140px] flex-1`}>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.status}
        </span>
        <span className="relative flex items-center">
          <select
            key={`status-${values.status}`}
            name="status"
            defaultValue={values.status}
            className={`${CONTROL} pe-5`}
          >
            <option value="">{t.allStatuses}</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {tEnum(dict, "bookingStatus", status)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute end-0 h-3.5 w-3.5 text-admin-muted-2"
            aria-hidden
          />
        </span>
      </label>

      <button type="submit" className={`${buttonClass("primary", "md")} h-[46px] px-5`}>
        <Funnel className="h-4 w-4" aria-hidden />
        {t.apply}
      </button>

      <button
        type="button"
        onClick={() => {
          setPeriodOpen(false);
          router.push(`${pathname}?tab=${tab}`, { scroll: false });
        }}
        className={`${buttonClass("secondary", "md")} h-[46px] px-4`}
      >
        <RotateCcw className="h-4 w-4" aria-hidden />
        {t.reset}
      </button>
    </form>
  );
}
