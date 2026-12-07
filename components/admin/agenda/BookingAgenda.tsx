"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  CalendarSearch,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  KeyRound,
  Plus,
  Play,
  Search,
  SlidersHorizontal,
  User,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { getDict, intlLocaleOf, tEnum, type Locale } from "@/i18n";
import { formatMonth } from "@/lib/utils";
import { MIN_RENTAL_DAYS } from "@/lib/booking-pricing";
import {
  addDays,
  isoDay,
  packLanes,
  parseIsoDay,
  placeBar,
  resolveRange,
  shiftAnchor,
  toneForBooking,
  type AgendaColumn,
  type AgendaTone,
  type AgendaView,
} from "@/lib/agenda";
import { EmptyState, buttonClass, inputClass } from "@/components/admin/ui";
import AgendaDetailPanel from "./AgendaDetailPanel";
import type { AgendaAgency, AgendaBooking, AgendaCar, AgendaMaintenance } from "./types";

const CAR_COLUMN_WIDTH = 208;

/** Bar colour per status family, shared by light and night modes. */
const TONE_CLASS: Record<AgendaTone, string> = {
  pending:
    "border border-admin-warning/40 bg-admin-warning/15 text-admin-warning-ink hover:bg-admin-warning/25",
  confirmed:
    "bg-gradient-to-r from-admin-gold-light to-admin-gold text-admin-on-gold shadow-[0_4px_12px_-6px_rgba(212,161,31,0.8)] hover:brightness-[1.03]",
  inProgress: "bg-admin-info text-admin-on-info hover:brightness-95",
  completed:
    "border border-admin-line bg-admin-neutral/15 text-admin-neutral hover:bg-admin-neutral/20",
  cancelled:
    "border border-admin-danger/30 bg-admin-danger/12 text-admin-danger-ink hover:bg-admin-danger/20",
  maintenance:
    "border border-admin-danger/40 bg-admin-danger/15 text-admin-danger-ink hover:bg-admin-danger/25",
};

const DOT_CLASS: Record<AgendaTone, string> = {
  pending: "bg-admin-warning-ink",
  confirmed: "bg-admin-gold",
  inProgress: "bg-admin-info",
  completed: "bg-admin-neutral",
  cancelled: "bg-admin-danger",
  maintenance: "bg-admin-danger",
};

const STATUS_PILL: Partial<Record<AgendaTone, { icon: LucideIcon; cls: string }>> = {
  confirmed: { icon: CheckCircle2, cls: "bg-admin-surface/90 text-admin-gold-ink" },
  inProgress: { icon: Play, cls: "bg-admin-surface/90 text-admin-info-ink" },
  pending: { icon: Clock, cls: "bg-admin-surface/90 text-admin-warning-ink" },
  completed: { icon: CheckCircle2, cls: "bg-admin-surface/90 text-admin-neutral" },
};

type LaneItem = {
  key: string;
  startMs: number;
  endMs: number;
  tone: AgendaTone;
  booking?: AgendaBooking;
  maintenance?: AgendaMaintenance;
  title: string;
};

type Availability = "available" | "rented" | "maintenance";

/** `YYYY-MM-DDTHH:mm`, the format the booking form's datetime inputs take. */
function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${isoDay(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BookingAgenda({
  lang,
  view,
  anchorIso,
  filters,
  cars,
  carChoices,
  agencies,
  bookings,
  maintenance,
  defaultSelectedId,
  nowIso,
  canContracts,
}: {
  lang: Locale;
  view: AgendaView;
  anchorIso: string;
  filters: Record<string, string>;
  cars: AgendaCar[];
  carChoices: { id: string; label: string }[];
  agencies: AgendaAgency[];
  bookings: AgendaBooking[];
  maintenance: AgendaMaintenance[];
  defaultSelectedId: string | null;
  nowIso: string;
  canContracts: boolean;
}) {
  const dict = getDict(lang);
  const t = dict.reservations.agenda;
  const router = useRouter();
  const pathname = usePathname();
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [extraOpen, setExtraOpen] = useState(false);
  const [draftQ, setDraftQ] = useState(filters.q ?? "");
  const [draftAgency, setDraftAgency] = useState(filters.locationId ?? "");
  const extraRef = useRef<HTMLDivElement>(null);

  const anchor = parseIsoDay(anchorIso) ?? new Date();
  const range = useMemo(
    () => resolveRange(view, parseIsoDay(anchorIso) ?? new Date()),
    [view, anchorIso]
  );

  const minColumnWidth = view === "month" ? 46 : view === "week" ? 92 : 62;
  const isMonth = view === "month";
  const barHeight = isMonth ? 26 : 40;
  const barGap = 4;
  const minRowHeight = 76;

  const selected = selectedId
    ? bookings.find((booking) => booking.id === selectedId) ?? null
    : null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedId(null);
        setDrawerOpen(false);
        setExtraOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!extraOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!extraRef.current?.contains(event.target as Node)) setExtraOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, [extraOpen]);

  const baseHref = (nextView: AgendaView, date: Date) => {
    const params = new URLSearchParams();
    params.set("tab", "agenda");
    params.set("view", nextView);
    params.set("date", isoDay(date));
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    return `/${lang}/admin/bookings?${params.toString()}`;
  };

  const applyFilters = (patch: Record<string, string>) => {
    const merged = {
      status: filters.status ?? "",
      carId: filters.carId ?? "",
      locationId: filters.locationId ?? "",
      q: filters.q ?? "",
      ...patch,
    };
    const params = new URLSearchParams();
    params.set("tab", "agenda");
    params.set("view", view);
    params.set("date", anchorIso);
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
    setExtraOpen(false);
  };

  const lanesByCar = useMemo(() => {
    const laneDict = getDict(lang);
    const grouped = new Map<string, LaneItem[]>();
    const push = (carId: string, item: LaneItem) => {
      const list = grouped.get(carId);
      if (list) list.push(item);
      else grouped.set(carId, [item]);
    };

    for (const booking of bookings) {
      push(booking.carId, {
        key: booking.id,
        startMs: new Date(booking.startIso).getTime(),
        endMs: new Date(booking.endIso).getTime(),
        tone: toneForBooking(booking.status),
        booking,
        title: `${booking.ref} · ${booking.customerName} · ${booking.carModel}`,
      });
    }
    for (const job of maintenance) {
      push(job.carId, {
        key: `m-${job.id}`,
        startMs: new Date(job.startIso).getTime(),
        endMs: new Date(job.endIso).getTime(),
        tone: "maintenance",
        maintenance: job,
        title: `${tEnum(laneDict, "maintenanceType", job.type)} · ${tEnum(
          laneDict,
          "maintenanceStatus",
          job.status
        )}`,
      });
    }

    const packed = new Map<string, { items: (LaneItem & { lane: number })[]; rows: number }>();
    for (const [carId, items] of grouped) {
      const laid = packLanes(items);
      packed.set(carId, {
        items: laid,
        rows: laid.reduce((max, item) => Math.max(max, item.lane), 0) + 1,
      });
    }
    return packed;
  }, [bookings, maintenance, lang]);

  const availabilityByCar = useMemo(() => {
    const nowMs = new Date(nowIso).getTime();
    const map = new Map<string, Availability>();
    for (const car of cars) {
      const inMaintenance =
        car.operationalStatus === "MAINTENANCE" ||
        maintenance.some(
          (job) =>
            job.carId === car.id &&
            job.status !== "CANCELLED" &&
            new Date(job.startIso).getTime() <= nowMs &&
            new Date(job.endIso).getTime() > nowMs
        );
      const rented =
        car.operationalStatus === "RENTED" ||
        bookings.some(
          (booking) =>
            booking.carId === car.id &&
            ["CONFIRMED", "READY_FOR_PICKUP", "IN_PROGRESS"].includes(booking.status) &&
            new Date(booking.startIso).getTime() <= nowMs &&
            new Date(booking.endIso).getTime() > nowMs
        );
      map.set(car.id, inMaintenance ? "maintenance" : rented ? "rented" : "available");
    }
    return map;
  }, [cars, bookings, maintenance, nowIso]);

  const localeTag = intlLocaleOf[lang];
  const weekdayFmt = new Intl.DateTimeFormat(localeTag, { weekday: "short" });
  const dayNumFmt = new Intl.DateTimeFormat(localeTag, { day: "numeric" });
  const dayMonthFmt = new Intl.DateTimeFormat(localeTag, { day: "numeric", month: "short" });
  const monthShortFmt = new Intl.DateTimeFormat(localeTag, { month: "short" });
  const monthYearFmt = new Intl.DateTimeFormat(localeTag, { month: "long", year: "numeric" });
  const yearFmt = new Intl.DateTimeFormat(localeTag, { year: "numeric" });
  const hourFmt = new Intl.DateTimeFormat(localeTag, { hour: "2-digit", minute: "2-digit" });

  const todayIso = isoDay(new Date(nowIso));
  const firstColumn = range.columns[0]?.day ?? anchor;
  const lastColumn = range.columns[range.columns.length - 1]?.day ?? anchor;
  const sameMonth =
    firstColumn.getFullYear() === lastColumn.getFullYear() &&
    firstColumn.getMonth() === lastColumn.getMonth();
  const rangeLabel =
    view === "month"
      ? formatMonth(anchor, lang)
      : view === "day"
        ? `${weekdayFmt.format(firstColumn)} ${dayMonthFmt.format(firstColumn)}`
        : sameMonth
          ? `${dayNumFmt.format(firstColumn)} – ${dayNumFmt.format(lastColumn)} ${monthYearFmt.format(firstColumn)}`
          : `${dayMonthFmt.format(firstColumn)} – ${dayMonthFmt.format(lastColumn)} ${yearFmt.format(lastColumn)}`;

  /** Prefilled creation link for a free slot: the minimum rental applies. */
  const slotHref = (car: AgendaCar, column: AgendaColumn) => {
    const pickup = new Date(column.start);
    if (view !== "day") pickup.setHours(10, 0, 0, 0);
    const params = new URLSearchParams();
    params.set("carId", car.id);
    params.set("pickupAt", toLocalInput(pickup));
    params.set("returnAt", toLocalInput(addDays(pickup, MIN_RENTAL_DAYS)));
    if (car.agency) {
      params.set("pickupLocation", car.agency);
      params.set("returnLocation", car.agency);
    }
    return `/${lang}/admin/bookings/new?${params.toString()}`;
  };

  const openBooking = (id: string) => {
    setSelectedId(id);
    setDrawerOpen(true);
  };

  if (cars.length === 0) {
    return (
      <EmptyState
        icon={CalendarSearch}
        title={t.emptyFleet}
        description={t.emptyFleetHint}
      />
    );
  }

  const boardMinWidth = CAR_COLUMN_WIDTH + range.columns.length * minColumnWidth;

  return (
    <div className="flex flex-col gap-[var(--bk-gap)]">
      {/* Control bar: view, period, filters — all real links / selects. */}
      <div data-agenda-toolbar className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-admin-line bg-admin-surface px-2.5 py-2 shadow-[var(--admin-shadow-card)]">
        <div className="inline-flex rounded-lg border border-admin-line bg-admin-bg/60 p-0.5">
          {(["day", "week", "month"] as AgendaView[]).map((option) => (
            <Link
              key={option}
              href={baseHref(option, anchor)}
              scroll={false}
              aria-current={option === view ? "true" : undefined}
              className={`inline-flex h-8 items-center rounded-md px-3 text-[11.5px] font-semibold transition-colors ${
                option === view
                  ? "bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] text-[#17191c] shadow-[0_6px_14px_-8px_rgba(212,161,31,0.9)]"
                  : "text-admin-muted hover:text-admin-ink"
              }`}
            >
              {t.views[option]}
            </Link>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
          <Link
            href={baseHref(view, shiftAnchor(view, anchor, -1))}
            scroll={false}
            aria-label={t.previous}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink"
          >
            <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </Link>
          <span className="inline-flex min-w-0 items-center gap-1.5 px-1 text-[12.5px] font-bold text-admin-ink">
            <CalendarDays className="h-4 w-4 shrink-0 text-admin-gold-ink" aria-hidden />
            <span className="truncate">{rangeLabel}</span>
          </span>
          <Link
            href={baseHref(view, shiftAnchor(view, anchor, 1))}
            scroll={false}
            aria-label={t.next}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink"
          >
            <ChevronRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </Link>
          <Link
            href={baseHref(view, shiftAnchor(view, anchor, 0))}
            scroll={false}
            className="ms-2 inline-flex h-8 items-center rounded-lg border border-admin-border-strong px-3 text-[11.5px] font-semibold text-admin-ink transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
          >
            {t.today}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <KeyRound
              className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted-2 start-2.5"
              aria-hidden
            />
            <select
              aria-label={t.filters.vehicle}
              value={filters.carId ?? ""}
              onChange={(event) => applyFilters({ carId: event.target.value })}
              className="h-9 w-[clamp(150px,12vw,190px)] appearance-none rounded-lg border border-admin-border-strong bg-admin-surface ps-8 pe-8 text-[11.5px] font-medium text-admin-ink focus:border-admin-gold-dark focus:outline-none focus:ring-2 focus:ring-admin-gold-dark"
            >
              <option value="">{t.filters.allVehicles}</option>
              {carChoices.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted-2 end-2.5"
              aria-hidden
            />
          </div>

          <div className="relative">
            <SlidersHorizontal
              className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted-2 start-2.5"
              aria-hidden
            />
            <select
              aria-label={t.filters.status}
              value={filters.status ?? ""}
              onChange={(event) => applyFilters({ status: event.target.value })}
              className="h-9 w-[clamp(150px,10vw,168px)] appearance-none rounded-lg border border-admin-border-strong bg-admin-surface ps-8 pe-8 text-[11.5px] font-medium text-admin-ink focus:border-admin-gold-dark focus:outline-none focus:ring-2 focus:ring-admin-gold-dark"
            >
              <option value="">{t.filters.allStatuses}</option>
              {["PENDING", "CONFIRMED", "READY_FOR_PICKUP", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"].map(
                (value) => (
                  <option key={value} value={value}>
                    {tEnum(dict, "bookingStatus", value)}
                  </option>
                )
              )}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted-2 end-2.5"
              aria-hidden
            />
          </div>

          <div ref={extraRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setDraftQ(filters.q ?? "");
                setDraftAgency(filters.locationId ?? "");
                setExtraOpen((open) => !open);
              }}
              aria-label={t.moreFilters}
              aria-expanded={extraOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                filters.q || filters.locationId
                  ? "border-admin-gold-dark bg-admin-gold-soft text-admin-gold-ink"
                  : "border-admin-border-strong text-admin-muted hover:text-admin-ink"
              }`}
            >
              <Search className="h-4 w-4" aria-hidden />
            </button>

            {extraOpen ? (
              <div className="absolute end-0 top-full z-40 mt-2 w-72 rounded-xl border border-admin-border-strong bg-admin-surface p-3 shadow-xl">
                <label
                  className="text-[10px] font-semibold uppercase tracking-wider text-admin-muted-2"
                  htmlFor="agenda-q"
                >
                  {t.filters.search}
                </label>
                <input
                  id="agenda-q"
                  type="search"
                  value={draftQ}
                  maxLength={60}
                  onChange={(event) => setDraftQ(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      applyFilters({ q: draftQ.trim() });
                    }
                  }}
                  className={`${inputClass} mt-1 w-full`}
                />
                {agencies.length > 0 ? (
                  <>
                    <label
                      className="mt-2 block text-[10px] font-semibold uppercase tracking-wider text-admin-muted-2"
                      htmlFor="agenda-agency"
                    >
                      {t.filters.agency}
                    </label>
                    <select
                      id="agenda-agency"
                      value={draftAgency}
                      onChange={(event) => setDraftAgency(event.target.value)}
                      className={`${inputClass} mt-1 w-full`}
                    >
                      <option value="">{t.filters.allAgencies}</option>
                      {agencies.map((agency) => (
                        <option key={agency.id} value={agency.id}>
                          {agency.name}
                        </option>
                      ))}
                    </select>
                  </>
                ) : null}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyFilters({ q: draftQ.trim(), locationId: draftAgency })
                    }
                    className={`${buttonClass("primary", "sm")} flex-1`}
                  >
                    {t.filters.apply}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyFilters({ q: "", locationId: "" })}
                    className={buttonClass("ghost", "sm")}
                  >
                    {t.filters.reset}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-stretch gap-[var(--bk-gap)]">
        <div data-agenda-board className="min-w-0 flex-1 overflow-hidden rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)]">
          <div data-agenda-scroll className="overflow-x-auto">
            <div style={{ minWidth: boardMinWidth }}>
              <div className="flex border-b border-admin-line">
                <div
                  className="sticky start-0 z-30 flex shrink-0 items-center border-e border-admin-line bg-admin-surface-elevated px-3 py-2 text-[10.5px] font-semibold uppercase tracking-wider text-admin-muted-2"
                  style={{ width: CAR_COLUMN_WIDTH }}
                >
                  {t.vehicleColumn}
                </div>
                <div className="flex min-w-0 flex-1">
                  {range.columns.map((column) => {
                    const isToday = isoDay(column.day) === todayIso;
                    return (
                      <div
                        key={column.key}
                        className={`flex min-w-0 flex-col items-center justify-center gap-0.5 border-e border-admin-line/50 py-1.5 text-center last:border-e-0 ${
                          isToday ? "bg-admin-gold-soft" : "bg-admin-surface-elevated"
                        }`}
                        style={{ width: `${100 / range.columns.length}%` }}
                      >
                        {view === "day" ? (
                          <span
                            dir="ltr"
                            className={`text-[10px] font-semibold ${
                              isToday ? "text-admin-gold-ink" : "text-admin-muted-2"
                            }`}
                          >
                            {hourFmt.format(column.start)}
                          </span>
                        ) : view === "month" ? (
                          <span
                            className={`text-[11px] font-bold ${
                              isToday ? "text-admin-gold-ink" : "text-admin-ink"
                            }`}
                          >
                            {column.day.getDate()}
                          </span>
                        ) : (
                          <>
                            <span
                              className={`text-[10px] font-semibold uppercase tracking-wide ${
                                isToday ? "text-admin-gold-ink" : "text-admin-muted-2"
                              }`}
                            >
                              {weekdayFmt.format(column.day)}
                            </span>
                            <span
                              className={`flex items-center gap-1 text-[11px] font-bold ${
                                isToday ? "text-admin-gold-ink" : "text-admin-ink"
                              }`}
                            >
                              {dayNumFmt.format(column.day)}
                              <span className="font-medium text-admin-muted-2">
                                {monthShortFmt.format(column.day)}
                              </span>
                            </span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {cars.map((car) => {
                const lane = lanesByCar.get(car.id);
                const laneCount = Math.max(1, lane?.rows ?? 1);
                const rowHeight = Math.max(
                  minRowHeight,
                  laneCount * (barHeight + barGap) + 12
                );
                // Mirrors the API's VEHICLE_UNAVAILABLE rule: a slot that would
                // be rejected on submit is not offered as a shortcut.
                const bookable =
                  !car.archived && car.operationalStatus !== "MAINTENANCE";
                const availability = availabilityByCar.get(car.id) ?? "available";

                return (
                  <div
                    key={car.id}
                    data-agenda-row={car.id}
                    className="flex border-b border-admin-line/60 last:border-b-0"
                    style={{ height: rowHeight }}
                  >
                    <div
                      className="sticky start-0 z-20 flex shrink-0 items-center gap-2.5 border-e border-admin-line bg-admin-surface px-2.5 py-2"
                      style={{ width: CAR_COLUMN_WIDTH }}
                    >
                      {car.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={car.image}
                          alt=""
                          loading="lazy"
                          className="h-10 w-[58px] shrink-0 rounded-lg border border-admin-line object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-[58px] shrink-0 items-center justify-center rounded-lg border border-admin-line bg-admin-bg text-admin-muted-2">
                          <KeyRound className="h-4 w-4" aria-hidden />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-bold leading-tight text-admin-ink">
                          {car.label}
                        </p>
                        <p
                          className="mt-0.5 truncate text-[10.5px] text-admin-muted-2"
                          dir="ltr"
                        >
                          {car.plate || t.detail.noPlate}
                        </p>
                        <AvailabilityBadge
                          tone={availability}
                          label={t.availability[availability]}
                        />
                      </div>
                    </div>

                    <div className="relative flex min-w-0 flex-1">
                      {range.columns.map((column) => {
                        const isToday = isoDay(column.day) === todayIso;
                        const tint = isToday ? "bg-admin-gold/[0.06]" : "";
                        if (!bookable) {
                          return (
                            <div
                              key={column.key}
                              title={t.unavailable}
                              className={`relative h-full shrink-0 border-e border-admin-line/40 last:border-e-0 ${tint}`}
                              style={{ width: `${100 / range.columns.length}%` }}
                            />
                          );
                        }
                        return (
                          <Link
                            key={column.key}
                            href={slotHref(car, column)}
                            title={t.createFromSlot}
                            className={`group relative h-full shrink-0 border-e border-admin-line/40 transition-colors last:border-e-0 hover:bg-admin-gold/[0.07] ${tint}`}
                            style={{ width: `${100 / range.columns.length}%` }}
                          >
                            <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <Plus className="h-3.5 w-3.5 text-admin-gold-ink" aria-hidden />
                            </span>
                          </Link>
                        );
                      })}

                      {(lane?.items ?? []).map((item) => {
                        const geo = placeBar(
                          new Date(item.startMs),
                          new Date(item.endMs),
                          range
                        );
                        if (!geo) return null;
                        const approxPx =
                          (geo.widthPct / 100) * (range.columns.length * minColumnWidth);
                        const compact = isMonth;
                        const showName = approxPx >= (compact ? 34 : 64);
                        const showMeta = !compact && approxPx >= 118;
                        const showPill = !compact && approxPx >= 178;
                        const pill = STATUS_PILL[item.tone];
                        const days = item.booking
                          ? item.booking.days
                          : Math.max(
                              1,
                              Math.ceil((item.endMs - item.startMs) / 86_400_000)
                            );
                        const daysLabel = (
                          days > 1 ? t.detail.days : t.detail.day
                        ).replace("{count}", String(days));
                        const startLabel = dayMonthFmt.format(new Date(item.startMs));
                        const endLabel = dayMonthFmt.format(new Date(item.endMs));
                        const selectedBar =
                          item.booking && item.booking.id === selectedId
                            ? "outline outline-2 outline-offset-1 outline-admin-ink/30 dark:outline-white/50"
                            : "";

                        const style = {
                          insetInlineStart: `${geo.leftPct}%`,
                          width: `calc(${geo.widthPct}% - 3px)`,
                          minWidth: compact ? 10 : 14,
                          top: 6 + item.lane * (barHeight + barGap),
                          height: barHeight,
                          zIndex: 10 + item.lane,
                        };

                        const inner = (
                          <>
                            {geo.continuesBefore ? (
                              <ChevronLeft
                                className="absolute top-1/2 h-3 w-3 -translate-y-1/2 opacity-70 start-1 rtl:-scale-x-100"
                                aria-hidden
                              />
                            ) : null}
                            <span className="flex min-w-0 items-center gap-1.5 pe-1">
                              {item.booking ? (
                                <User className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden />
                              ) : (
                                <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              )}
                              {showName ? (
                                <span className="truncate text-[11.5px] font-bold leading-tight">
                                  {item.booking
                                    ? item.booking.customerName
                                    : tEnum(dict, "maintenanceType", item.maintenance?.type ?? "")}
                                </span>
                              ) : null}
                            </span>
                            {showMeta ? (
                              <span className="mt-[2px] flex min-w-0 items-center gap-1.5 text-[10px] font-medium leading-tight opacity-85">
                                <CalendarDays className="h-3 w-3 shrink-0" aria-hidden />
                                <span className="truncate" dir="ltr">
                                  {startLabel} → {endLabel} ({daysLabel})
                                </span>
                              </span>
                            ) : null}
                            {showPill && pill ? (
                              <span
                                className={`absolute top-1/2 flex h-[19px] -translate-y-1/2 items-center gap-1 rounded-full px-2 text-[9.5px] font-bold shadow-sm end-1.5 ${pill.cls}`}
                              >
                                <pill.icon className="h-2.5 w-2.5" aria-hidden />
                                {tEnum(dict, "bookingStatus", item.booking!.status)}
                              </span>
                            ) : null}
                            {geo.continuesAfter ? (
                              <ChevronRight
                                className="absolute top-1/2 h-3 w-3 -translate-y-1/2 opacity-70 end-1 rtl:-scale-x-100"
                                aria-hidden
                              />
                            ) : null}
                          </>
                        );

                        return item.booking ? (
                          <button
                            key={item.key}
                            type="button"
                            title={item.title}
                            aria-label={item.title}
                            aria-pressed={selectedId === item.booking.id}
                            onClick={() => openBooking(item.booking!.id)}
                            data-agenda-bar={item.booking.id}
                            className={`absolute flex flex-col justify-center overflow-hidden rounded-[9px] px-2 text-start transition-[filter,background-color] ${TONE_CLASS[item.tone]} ${selectedBar}`}
                            style={style}
                          >
                            {inner}
                          </button>
                        ) : (
                          <div
                            key={item.key}
                            title={item.title}
                            className={`absolute flex flex-col justify-center overflow-hidden rounded-[9px] px-2 ${TONE_CLASS[item.tone]}`}
                            style={style}
                          >
                            {inner}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {bookings.length === 0 ? (
            <p className="flex items-center gap-2 border-t border-admin-line/60 px-3 py-2 text-[11px] text-admin-muted-2">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              {t.noBookings} — {t.createHint}
            </p>
          ) : null}
        </div>

        {selected ? (
          <AgendaDetailPanel
            lang={lang}
            booking={selected}
            variant="panel"
            canContracts={canContracts}
            onClose={() => {
              setSelectedId(null);
              setDrawerOpen(false);
            }}
          />
        ) : null}
      </div>

      <AgendaLegend title={t.legendTitle} labels={t.legend} />

      {selected && drawerOpen ? (
        <AgendaDetailPanel
          lang={lang}
          booking={selected}
          variant="drawer"
          canContracts={canContracts}
          onClose={() => {
            setSelectedId(null);
            setDrawerOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

function AvailabilityBadge({
  tone,
  label,
}: {
  tone: Availability;
  label: string;
}) {
  const cls =
    tone === "maintenance"
      ? "border-admin-danger/40 bg-admin-danger/12 text-admin-danger-ink"
      : tone === "rented"
        ? "border-admin-danger/40 bg-admin-danger/10 text-admin-danger-ink"
        : "border-admin-success/35 bg-admin-success/12 text-admin-success-ink";
  const Icon = tone === "maintenance" ? Wrench : tone === "rented" ? KeyRound : CheckCircle2;
  return (
    <span
      className={`mt-1 inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] text-[9.5px] font-semibold ${cls}`}
    >
      <Icon className="h-2.5 w-2.5" aria-hidden />
      {label}
    </span>
  );
}

function AgendaLegend({
  title,
  labels,
}: {
  title: string;
  labels: Record<string, string>;
}) {
  const entries: { tone: AgendaTone; label: string }[] = [
    { tone: "confirmed", label: labels.confirmed },
    { tone: "inProgress", label: labels.inProgress },
    { tone: "pending", label: labels.pending },
    { tone: "completed", label: labels.completed },
    { tone: "cancelled", label: labels.cancelled },
    { tone: "maintenance", label: labels.maintenance },
  ];
  return (
    <div data-agenda-legend className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-admin-line bg-admin-surface px-4 py-2.5 shadow-[var(--admin-shadow-card)]">
      <span className="sr-only">{title}</span>
      <span className="flex items-center gap-2 text-[11px] font-medium text-admin-muted">
        <span className="h-3 w-3 rounded-full bg-admin-success" />
        {labels.available}
      </span>
      {entries.map((entry) => (
        <span
          key={entry.tone}
          className="flex items-center gap-2 text-[11px] font-medium text-admin-muted"
        >
          {entry.tone === "maintenance" ? (
            <Wrench className="h-3 w-3 text-admin-danger-ink" aria-hidden />
          ) : (
            <span className={`h-3 w-3 rounded-full ${DOT_CLASS[entry.tone]}`} />
          )}
          {entry.label}
        </span>
      ))}
      <span className="ms-auto hidden items-center gap-1.5 text-[10.5px] text-admin-muted-2 xl:flex">
        <Eye className="h-3 w-3" aria-hidden />
        {labels.outside}
      </span>
    </div>
  );
}
