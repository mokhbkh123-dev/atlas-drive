"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarSearch,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Wrench,
} from "lucide-react";

import { getDict, intlLocaleOf, tEnum, type Locale } from "@/i18n";
import { formatMonth } from "@/lib/utils";
import { MIN_RENTAL_DAYS } from "@/lib/booking-pricing";
import {
  addDays,
  isoDay,
  isWeekend,
  packLanes,
  parseIsoDay,
  placeBar,
  resolveRange,
  shiftAnchor,
  toneForBooking,
  type AgendaColumn,
  type AgendaView,
  type AgendaTone,
} from "@/lib/agenda";
import { EmptyState, buttonClass } from "@/components/admin/ui";
import ReservationPanel from "./ReservationPanel";
import type { AgendaBooking, AgendaCar, AgendaMaintenance } from "./types";

const BAR_HEIGHT = 22;
const BAR_GAP = 4;
const CAR_COLUMN_WIDTH = 232;

/**
 * Bar colour per visual family. Gold is a confirmed reservation, blue a live
 * rental, grey a closed one, red anything that takes the vehicle out of the
 * fleet; a pending enquiry is outlined rather than filled because it does not
 * hold the vehicle yet.
 */
const TONE_CLASS: Record<AgendaTone, string> = {
  pending:
    "border border-dashed border-admin-gold/60 bg-admin-gold/10 text-admin-gold hover:bg-admin-gold/20",
  confirmed: "bg-admin-gold/85 text-[#0a0a0a] hover:bg-admin-gold",
  inProgress: "bg-[#4aa3ff]/85 text-[#04121f] hover:bg-[#4aa3ff]",
  completed: "bg-[#546274]/70 text-admin-muted hover:bg-[#546274]",
  cancelled: "bg-admin-danger/25 text-admin-danger border border-admin-danger/40",
  maintenance: "bg-admin-danger/15 text-admin-danger border border-admin-danger/50",
};

/** Swatches of the legend, kept separate from the bar classes they describe. */
const LEGEND_SWATCH: Record<AgendaTone, string> = {
  pending: "border border-dashed border-admin-gold/60 bg-admin-gold/10",
  confirmed: "bg-admin-gold/85",
  inProgress: "bg-[#4aa3ff]/85",
  completed: "bg-[#546274]/70",
  cancelled: "bg-admin-danger/25 border border-admin-danger/40",
  maintenance: "bg-admin-danger/15 border border-admin-danger/50",
};

type LaneItem = {
  key: string;
  startMs: number;
  endMs: number;
  tone: AgendaTone;
  /** Booking only: clicking the bar opens the side panel. */
  booking?: AgendaBooking;
  maintenance?: AgendaMaintenance;
  title: string;
};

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
  bookings,
  maintenance,
  resultCount,
}: {
  lang: Locale;
  view: AgendaView;
  anchorIso: string;
  filters: Record<string, string>;
  cars: AgendaCar[];
  bookings: AgendaBooking[];
  maintenance: AgendaMaintenance[];
  resultCount: number;
}) {
  const dict = getDict(lang);
  const t = dict.reservations.agenda;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const todayRef = useRef<HTMLDivElement>(null);

  const anchor = parseIsoDay(anchorIso) ?? new Date();
  const range = useMemo(
    () => resolveRange(view, parseIsoDay(anchorIso) ?? new Date()),
    [view, anchorIso]
  );
  // Columns are percentage-wide so bars and grid always agree; these are only
  // the minimum widths that make the board scroll instead of crushing cells.
  const minColumnWidth = view === "month" ? 44 : view === "week" ? 128 : 96;

  const selected = selectedId
    ? bookings.find((booking) => booking.id === selectedId) ?? null
    : null;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Center the visible slice on today when the period changes; the browser
  // resolves the scroll direction, so this stays correct in Arabic RTL.
  useEffect(() => {
    todayRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [view, anchorIso]);

  const hrefFor = (nextView: AgendaView, date: Date) => {
    const params = new URLSearchParams();
    params.set("view", nextView);
    params.set("date", isoDay(date));
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    return `/${lang}/admin/bookings?${params.toString()}`;
  };

  const lanesByCar = useMemo(() => {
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
        title: `${booking.ref} · ${booking.customerName} · ${booking.carLabel}`,
      });
    }
    for (const job of maintenance) {
      push(job.carId, {
        key: `m-${job.id}`,
        startMs: new Date(job.startIso).getTime(),
        endMs: new Date(job.endIso).getTime(),
        tone: "maintenance",
        maintenance: job,
        title: `${tEnum(dict, "maintenanceType", job.type)} · ${tEnum(
          dict,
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
  }, [bookings, maintenance, dict]);

  const dayLabel = new Intl.DateTimeFormat(intlLocaleOf[lang], {
    weekday: "short",
    day: "numeric",
  });
  const hourLabel = new Intl.DateTimeFormat(intlLocaleOf[lang], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const todayIso = isoDay(new Date());

  const firstColumn = range.columns[0]?.day ?? anchor;
  const lastColumn = range.columns[range.columns.length - 1]?.day ?? anchor;
  const rangeLabel =
    view === "month"
      ? formatMonth(anchor, lang)
      : view === "day"
        ? dayLabel.format(firstColumn)
        : `${dayLabel.format(firstColumn)} → ${dayLabel.format(lastColumn)}`;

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

  if (cars.length === 0) {
    return (
      <EmptyState
        icon={CalendarSearch}
        title={t.emptyFleet}
        description={t.emptyFleetHint}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-admin-line bg-admin-surface p-0.5">
            {(["day", "week", "month"] as AgendaView[]).map((option) => (
              <Link
                key={option}
                href={hrefFor(option, anchor)}
                scroll={false}
                aria-current={option === view ? "true" : undefined}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  option === view
                    ? "bg-admin-gold text-admin-bg"
                    : "text-admin-muted hover:text-admin-ink"
                }`}
              >
                {t.views[option]}
              </Link>
            ))}
          </div>

          <div className="inline-flex items-center gap-1">
            <Link
              href={hrefFor(view, shiftAnchor(view, anchor, -1))}
              scroll={false}
              aria-label={t.previous}
              className={`${buttonClass("ghost", "sm")} px-2`}
            >
              <ChevronLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
            <Link
              href={hrefFor(view, shiftAnchor(view, anchor, 0))}
              scroll={false}
              className={buttonClass("ghost", "sm")}
            >
              {t.today}
            </Link>
            <Link
              href={hrefFor(view, shiftAnchor(view, anchor, 1))}
              scroll={false}
              aria-label={t.next}
              className={`${buttonClass("ghost", "sm")} px-2`}
            >
              <ChevronRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>

          <p className="ms-1 text-sm font-medium text-admin-ink">{rangeLabel}</p>
        </div>

        <p className="text-xs text-admin-muted-2">
          {t.filters.results.replace("{count}", String(resultCount))}
        </p>
      </div>

      <AgendaLegend title={t.legendTitle} labels={t.legend} />

      <div
        className="overflow-auto rounded-xl border border-admin-line bg-admin-surface"
        style={{ maxHeight: "calc(100vh - 290px)" }}
      >
        <div
          className="w-max min-w-full"
          style={{ minWidth: CAR_COLUMN_WIDTH + range.columns.length * minColumnWidth }}
        >
          <div className="sticky top-0 z-30 flex border-b border-admin-line bg-admin-surface-elevated">
            <div
              className="sticky start-0 z-40 flex shrink-0 items-center border-e border-admin-line bg-admin-surface-elevated px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-admin-muted-2"
              style={{ width: CAR_COLUMN_WIDTH }}
            >
              {t.vehicleColumn}
            </div>
            {range.columns.map((column) => {
              const isToday = isoDay(column.day) === todayIso;
              return (
                <div
                  key={column.key}
                  ref={isToday ? todayRef : undefined}
                  className={`flex shrink-0 flex-col items-center justify-center gap-0.5 border-e border-admin-line/60 py-1.5 text-[10px] ${
                    isWeekend(column.day) ? "bg-white/[0.03]" : ""
                  } ${isToday ? "text-admin-gold" : "text-admin-muted-2"}`}
                  style={{ width: `${100 / range.columns.length}%` }}
                >
                  {view === "day" ? (
                    <span dir="ltr">{hourLabel.format(column.start)}</span>
                  ) : (
                    <>
                      <span className="uppercase tracking-wide opacity-70">
                        {dayLabel.format(column.day)}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                          isToday ? "bg-admin-gold text-admin-bg" : ""
                        }`}
                      >
                        {column.day.getDate()}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {cars.map((car) => {
            const lane = lanesByCar.get(car.id);
            const laneHeight =
              Math.max(1, lane?.rows ?? 1) * (BAR_HEIGHT + BAR_GAP) + 8;
            // Mirrors the API's VEHICLE_UNAVAILABLE rule: a slot that would be
            // rejected on submit is not offered as a shortcut.
            const bookable =
              !car.archived && car.operationalStatus !== "MAINTENANCE";
            return (
              <div
                key={car.id}
                className="flex border-b border-admin-line/50 last:border-b-0"
                style={{ height: Math.max(52, laneHeight) }}
              >
                <div
                  className="sticky start-0 z-20 shrink-0 border-e border-admin-line bg-admin-surface px-3 py-2"
                  style={{ width: CAR_COLUMN_WIDTH }}
                >
                  <div className="truncate text-xs font-medium text-admin-ink">
                    {car.label}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-admin-muted-2">
                    <span className="truncate">{car.model}</span>
                    {car.plate && (
                      <span className="font-mono" dir="ltr">
                        {car.plate}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    {car.agency && (
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-admin-muted">
                        {car.agency}
                      </span>
                    )}
                    {car.archived && (
                      <span className="rounded bg-admin-danger/10 px-1.5 py-0.5 text-[9px] text-admin-danger">
                        {t.archived}
                      </span>
                    )}
                    {car.operationalStatus !== "AVAILABLE" && (
                      <span className="rounded bg-admin-danger/10 px-1.5 py-0.5 text-[9px] text-admin-danger">
                        {tEnum(dict, "operationalStatus", car.operationalStatus)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative flex flex-1">
                  {/* The grid itself is the availability: a free cell books the vehicle. */}
                  {range.columns.map((column) => {
                    const weekend = isWeekend(column.day)
                      ? "bg-white/[0.02]"
                      : "";
                    if (!bookable) {
                      return (
                        <div
                          key={column.key}
                          title={t.unavailable}
                          className={`relative h-full shrink-0 border-e border-admin-line/40 ${weekend}`}
                          style={{ width: `${100 / range.columns.length}%` }}
                        />
                      );
                    }
                    return (
                      <Link
                        key={column.key}
                        href={slotHref(car, column)}
                        title={t.createFromSlot}
                        className={`group relative h-full shrink-0 border-e border-admin-line/40 transition-colors hover:bg-admin-success/10 ${weekend}`}
                        style={{ width: `${100 / range.columns.length}%` }}
                      >
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <Plus className="h-3.5 w-3.5 text-admin-success" aria-hidden />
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
                    const showVehicle = approxPx >= 230;
                    const showText = approxPx >= 92;

                    const text = item.booking
                      ? showVehicle
                        ? `${item.booking.customerName} · ${item.booking.carLabel}`
                        : item.booking.customerName
                      : tEnum(dict, "maintenanceType", item.maintenance?.type ?? "");

                    const inner = (
                      <>
                        {!item.booking && (
                          <Wrench className="h-3 w-3 shrink-0" aria-hidden />
                        )}
                        {showText && <span className="truncate">{text}</span>}
                      </>
                    );

                    const style = {
                      insetInlineStart: `${geo.leftPct}%`,
                      width: `calc(${geo.widthPct}% - 3px)`,
                      minWidth: 12,
                      top: item.lane * (BAR_HEIGHT + BAR_GAP) + 4,
                      height: BAR_HEIGHT,
                      zIndex: 10 + item.lane,
                    };

                    return item.booking ? (
                      <button
                        key={item.key}
                        type="button"
                        title={item.title}
                        onClick={() => setSelectedId(item.booking!.id)}
                        className={`absolute flex items-center gap-1 overflow-hidden rounded-md px-2 text-start text-[10px] font-medium transition ${TONE_CLASS[item.tone]}`}
                        style={style}
                      >
                        {geo.continuesBefore && (
                          <ChevronLeft
                            className="h-3 w-3 shrink-0 opacity-70 rtl:-scale-x-100"
                            aria-hidden
                          />
                        )}
                        {inner}
                        {geo.continuesAfter && (
                          <ChevronRight
                            className="h-3 w-3 shrink-0 opacity-70 rtl:-scale-x-100"
                            aria-hidden
                          />
                        )}
                      </button>
                    ) : (
                      <div
                        key={item.key}
                        title={item.title}
                        className={`absolute flex items-center gap-1 overflow-hidden rounded-md px-2 text-[10px] font-medium ${TONE_CLASS[item.tone]}`}
                        style={style}
                      >
                        {geo.continuesBefore && (
                          <ChevronLeft
                            className="h-3 w-3 shrink-0 opacity-70 rtl:-scale-x-100"
                            aria-hidden
                          />
                        )}
                        {inner}
                        {geo.continuesAfter && (
                          <ChevronRight
                            className="h-3 w-3 shrink-0 opacity-70 rtl:-scale-x-100"
                            aria-hidden
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {resultCount === 0 ? (
        <p className="flex items-center gap-2 text-xs text-admin-muted-2">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          {t.noBookings} — {t.createHint}
        </p>
      ) : null}

      {selected && (
        <ReservationPanel
          lang={lang}
          booking={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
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
    { tone: "completed", label: labels.completed },
    { tone: "pending", label: labels.pending },
    { tone: "cancelled", label: labels.cancelled },
    { tone: "maintenance", label: labels.maintenance },
  ];
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] text-admin-muted-2">
      <li className="font-semibold uppercase tracking-wider">{title}</li>
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-sm border border-admin-success/50 bg-admin-success/15" />
        {labels.available}
      </li>
      {entries.map((entry) => (
        <li key={entry.tone} className="flex items-center gap-1.5">
          <span
            className={`h-2.5 w-4 rounded-sm ${LEGEND_SWATCH[entry.tone]}`}
          />
          {entry.label}
        </li>
      ))}
    </ul>
  );
}
