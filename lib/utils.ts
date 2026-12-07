import { intlLocaleOf, type Locale } from "@/i18n/config";
import { convertFromEur, DEFAULT_CURRENCY, type Currency } from "@/lib/currency";

/**
 * `ar-MA` wraps every date/currency segment in U+200F marks, which makes the
 * bidi algorithm reorder them inside an RTL paragraph — a rental period then
 * reads "2026/10/25 - 2026-11-02" instead of "25/10/2026 - 02/11/2026".
 * The digits are Latin either way, so dropping the marks keeps the value
 * readable without changing a single character the admin copies or exports.
 */
function readable(value: string, locale: Locale): string {
  return locale === "ar" ? value.replace(/[\u200F\u200E]/g, "") : value;
}

export function formatCurrency(
  amount: number | string | bigint,
  locale: Locale = "fr",
  currency: Currency = DEFAULT_CURRENCY
): string {
  const num = typeof amount === "string" ? parseFloat(amount) : Number(amount);
  return readable(
    new Intl.NumberFormat(intlLocaleOf[locale], {
      style: "currency",
      currency,
      currencyDisplay: currency === "USD" ? "narrowSymbol" : "symbol",
    }).format(convertFromEur(num, currency)),
    locale
  );
}

/** Locale-aware short date (e.g. 21/10/2026). */
export function formatDate(
  date: Date | string | number,
  locale: Locale = "fr"
): string {
  return readable(new Date(date).toLocaleDateString(intlLocaleOf[locale]), locale);
}

/** Locale-aware date + time (e.g. 21/10/2026 14:30). */
export function formatDateTime(
  date: Date | string | number,
  locale: Locale = "fr"
): string {
  // The default toLocaleString appends seconds, which is noise for a rental
  // window that is always booked on a whole minute. dateStyle:"short" would
  // drop them but also abbreviates the year, so the fields are listed instead.
  return readable(
    new Date(date).toLocaleString(intlLocaleOf[locale], {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
    locale
  );
}

/** Locale-aware wall clock, e.g. "12:00" — the pickup/return time only. */
export function formatTime(
  date: Date | string | number,
  locale: Locale = "fr"
): string {
  return readable(
    new Date(date).toLocaleTimeString(intlLocaleOf[locale], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    locale
  );
}

/** Locale-aware month header, e.g. "novembre 2026" / "نوفمبر ٢٠٢٦". */
export function formatMonth(date: Date | string | number, locale: Locale = "fr"): string {
  return readable(
    new Intl.DateTimeFormat(intlLocaleOf[locale], {
      month: "long",
      year: "numeric",
    }).format(new Date(date)),
    locale
  );
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Accept only a real `YYYY-MM-DD` calendar date from a URL. A shape-only test
 * lets `2026-13-45` through, which then renders as "Invalid Date".
 */
export function dateParam(value?: string): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  const roundTrips =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;
  return roundTrips ? value : undefined;
}

/** Accept only a 24-hour `HH:MM` wall clock from a URL. */
export function timeParam(value?: string): string | undefined {
  return value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : undefined;
}

/**
 * Free-text place from a URL (an airport or agency name the select displayed).
 * Same sanitation as the booking field, so the prefilled input is safe to echo.
 */
export function placeParam(value?: string): string | undefined {
  if (!value) return undefined;
  const cleaned = value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return cleaned || undefined;
}

/** Join a date and an optional time into the instant string the API stores. */
export function withTime(date?: string, time?: string): string | undefined {
  if (!date) return undefined;
  return time ? `${date}T${time}` : date;
}

/** `HH:MM` options for the pickup/return time selects. */
export const TIME_OPTIONS: string[] = Array.from({ length: 31 }, (_, index) => {
  const minutes = 7 * 60 + index * 30; // 07:00 → 22:00, every half hour
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
});

export type SearchContext = {
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  city?: string;
  pickupLocation?: string;
  returnCity?: string;
  returnLocation?: string;
};

/** Renders a stored instant as the `YYYY-MM-DD` an `<input type="date">` needs. */
export function isoDateValue(date: Date | string | null | undefined): string {
  if (date === null || date === undefined) return "";
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  return value.toISOString().slice(0, 10);
}

/**
 * Appends the period and pickup city chosen in the search bar to a fleet or
 * booking link, so the request form opens prefilled instead of empty.
 */
export function withSearchContext(href: string, context: SearchContext): string {
  const query = new URLSearchParams();
  if (context.pickupDate) query.set("pickupDate", context.pickupDate);
  if (context.pickupTime) query.set("pickupTime", context.pickupTime);
  if (context.returnDate) query.set("returnDate", context.returnDate);
  if (context.returnTime) query.set("returnTime", context.returnTime);
  if (context.city) query.set("city", context.city);
  if (context.pickupLocation) query.set("pickupLocation", context.pickupLocation);
  if (context.returnCity) query.set("returnCity", context.returnCity);
  if (context.returnLocation) query.set("returnLocation", context.returnLocation);
  const params = query.toString();
  if (!params) return href;
  return `${href}${href.includes("?") ? "&" : "?"}${params}`;
}
