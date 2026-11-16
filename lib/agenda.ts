/**
 * Geometry of the reservations agenda.
 *
 * The board is one continuous time range split into uniform columns, so a bar
 * is placed by a percentage of the visible range instead of by column index.
 * Positioning uses `inset-inline-start`, which the browser mirrors on its own
 * in Arabic RTL — the same numbers drive both directions.
 *
 * Stays free of Node built-ins: client components import this module.
 */

export type AgendaView = "day" | "week" | "month";

export const AGENDA_VIEWS: AgendaView[] = ["day", "week", "month"];

const MS_DAY = 86_400_000;
const MS_HOUR = 3_600_000;

export type AgendaColumn = {
  /** Stable key for React and for the URL: `YYYY-MM-DD`, or `YYYY-MM-DDTHH` in day view. */
  key: string;
  start: Date;
  end: Date;
  /** Day the column belongs to (the column itself in day view). */
  day: Date;
};

export type AgendaRange = {
  start: Date;
  end: Date;
  columns: AgendaColumn[];
};

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Local `YYYY-MM-DD`, the format the URL carries. */
export function isoDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Strict `YYYY-MM-DD` parser: anything else (missing, malformed, a real date
 * outside the calendar) becomes null so the caller falls back to today rather
 * than rendering `Invalid Date`.
 */
export function parseIsoDay(value?: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== (m ?? 1) - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

/** Monday-first week, the convention the Moroccan fleet is scheduled on. */
export function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7;
  return addDays(startOfDay(date), -offset);
}

function dayColumn(start: Date): AgendaColumn {
  return { key: isoDay(start), start, end: addDays(start, 1), day: start };
}

/**
 * The visible range and its uniform columns. Day view is the one divided into
 * hours, because a vehicle can legitimately be rented twice in a day and the
 * administrator has to see the turnaround.
 */
export function resolveRange(view: AgendaView, anchor: Date): AgendaRange {
  if (view === "day") {
    const day = startOfDay(anchor);
    const columns = Array.from({ length: 24 }, (_, hour) => {
      const start = new Date(day.getTime() + hour * MS_HOUR);
      return {
        key: `${isoDay(day)}T${String(hour).padStart(2, "0")}`,
        start,
        end: new Date(start.getTime() + MS_HOUR),
        day,
      };
    });
    return { start: day, end: addDays(day, 1), columns };
  }

  if (view === "week") {
    const first = startOfWeek(anchor);
    const columns = Array.from({ length: 7 }, (_, i) => dayColumn(addDays(first, i)));
    return { start: first, end: addDays(first, 7), columns };
  }

  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const count = last.getDate();
  const columns = Array.from({ length: count }, (_, i) =>
    dayColumn(new Date(anchor.getFullYear(), anchor.getMonth(), i + 1))
  );
  return { start: first, end: addDays(first, count), columns };
}

/** One step backwards/forwards in the current view; `0` jumps to today. */
export function shiftAnchor(view: AgendaView, anchor: Date, step: -1 | 0 | 1): Date {
  if (step === 0) return startOfDay(new Date());
  if (view === "day") return addDays(anchor, step);
  if (view === "week") return addDays(anchor, step * 7);
  const date = new Date(anchor);
  date.setMonth(date.getMonth() + step, 1);
  return date;
}

export type BarPlacement = {
  /** Percentage of the visible range where the bar starts. */
  leftPct: number;
  widthPct: number;
  /** The bar is cut by the left edge of the range. */
  continuesBefore: boolean;
  /** The bar is cut by the right edge of the range. */
  continuesAfter: boolean;
};

/** Half-open `[start, end)` like the availability rules; null when out of view. */
export function placeBar(
  start: Date,
  end: Date,
  range: Pick<AgendaRange, "start" | "end">
): BarPlacement | null {
  const total = range.end.getTime() - range.start.getTime();
  if (total <= 0) return null;
  const from = Math.max(start.getTime(), range.start.getTime());
  const to = Math.min(end.getTime(), range.end.getTime());
  if (to <= from) return null;
  return {
    leftPct: ((from - range.start.getTime()) / total) * 100,
    widthPct: ((to - from) / total) * 100,
    continuesBefore: start.getTime() < range.start.getTime(),
    continuesAfter: end.getTime() > range.end.getTime(),
  };
}

/**
 * Stack bars that overlap in the same vehicle lane. Only unconfirmed enquiries
 * can overlap — a confirmed booking is blocked by the API — but the enquiry
 * must stay visible, so it gets its own sub-row instead of hiding another one.
 */
export function packLanes<T extends { startMs: number; endMs: number }>(
  bars: T[]
): (T & { lane: number })[] {
  const laneEnds: number[] = [];
  return bars
    .slice()
    .sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs)
    .map((bar) => {
      let lane = laneEnds.findIndex((end) => end <= bar.startMs);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(bar.endMs);
      } else {
        laneEnds[lane] = bar.endMs;
      }
      return { ...bar, lane };
    });
}

/** Visual families; the classes and the legend live in the component. */
export type AgendaTone =
  | "pending"
  | "confirmed"
  | "inProgress"
  | "completed"
  | "cancelled"
  | "maintenance";

export function toneForBooking(status: string): AgendaTone {
  switch (status) {
    case "PENDING":
      return "pending";
    case "CONFIRMED":
    case "READY_FOR_PICKUP":
      return "confirmed";
    case "IN_PROGRESS":
      return "inProgress";
    case "COMPLETED":
      return "completed";
    case "CANCELLED":
    case "REJECTED":
      return "cancelled";
    default:
      return "cancelled";
  }
}

/** Weekend columns, shaded so a busy Saturday reads differently. */
export function isWeekend(day: Date): boolean {
  const dow = day.getDay();
  return dow === 0 || dow === 6;
}
