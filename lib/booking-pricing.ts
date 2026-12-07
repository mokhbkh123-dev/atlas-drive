/**
 * Central business rules for the public booking request flow.
 *
 * Duration rules are shared by the client-side form and the server-side API so
 * the browser can never submit a total that the server would disagree with.
 *
 * Pricing is server-side only: the public booking form must not display a
 * daily rate or a total, because a request is only an enquiry until the agency
 * confirms it. `quoteRental` is therefore called from API routes and is used to
 * store the agreed tariff on the booking record.
 */

import type { Car } from "@prisma/client";

/** Minimum number of calendar days a rental request may cover. */
export const MIN_RENTAL_DAYS = 3;

/** Values Prisma returns Decimal columns as, plus serialized client payloads. */
type MoneyInput = string | number | null | undefined | { toString(): string };

/** Convert a Decimal/string/number money value to a non-negative number. */
export function toMoney(value: MoneyInput): number {
  if (value === null || value === undefined) return 0;
  const parsed = Number(typeof value === "object" ? value.toString() : value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/** Round to the smallest currency unit (2 decimals) for EUR. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export type RentalDuration = {
  /** Non-negative calendar-day difference between pickup and return. */
  days: number;
  /** Whether the return date is after the pickup date. */
  validRange: boolean;
  /** Whether the duration respects MIN_RENTAL_DAYS. */
  meetsMinimum: boolean;
  /** Minimum duration, exposed for UI messages. */
  minDays: number;
};

export type RentalQuote = RentalDuration & {
  /** Catalogue daily rate of the vehicle, in EUR (for 1-6 days). */
  dailyPrice: number;
  /** Catalogue daily rate for 7+ days, in EUR. */
  dailyPrice7plus: number;
  /** Caution collected separately at pickup, in EUR. Not part of `total`. */
  deposit: number;
  /** Calculated total based on tiered pricing, in EUR. */
  total: number;
};

function calendarDayNumber(value: string | Date): number | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  }

  if (typeof value !== "string" || !value.trim()) return null;

  // Date inputs and this API use ISO calendar dates (YYYY-MM-DD). Read the
  // date portion directly so the calculation stays timezone-independent.
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
}

/**
 * Calendar-day difference between the pickup date and the return date.
 * Returns 0 when either date is missing or invalid.
 */
export function getRentalDays(pickupAt: string | Date, returnAt: string | Date): number {
  const pickupDay = calendarDayNumber(pickupAt);
  const returnDay = calendarDayNumber(returnAt);
  if (pickupDay === null || returnDay === null) return 0;

  const diff = Math.round((returnDay - pickupDay) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

/** Whether the return calendar day is strictly after the pickup calendar day. */
export function hasValidDateRange(pickupAt: string | Date, returnAt: string | Date): boolean {
  const pickupDay = calendarDayNumber(pickupAt);
  const returnDay = calendarDayNumber(returnAt);
  if (pickupDay === null || returnDay === null) return false;
  return returnDay > pickupDay;
}

/** Calculate the billable duration of a request, independently of any vehicle. */
export function calculateRentalDuration(pickupAt: string | Date, returnAt: string | Date): RentalDuration {
  const days = getRentalDays(pickupAt, returnAt);
  const validRange = hasValidDateRange(pickupAt, returnAt);

  return {
    days,
    validRange,
    meetsMinimum: validRange && days >= MIN_RENTAL_DAYS,
    minDays: MIN_RENTAL_DAYS,
  };
}

/**
 * Price a request from the vehicle's own catalogue rate using tiered pricing.
 *
 * The deposit is returned separately: it is a caution held at pickup, never a
 * component of the rental price.
 *
 * Pricing rules:
 * - 1-6 days: uses dailyPrice (or dailyPrice1to6 if set)
 * - 7+ days: uses dailyPrice7plus if set, otherwise falls back to dailyPrice
 */
export function quoteRental(
  car: Pick<Car, "dailyPrice" | "dailyPrice1to6" | "dailyPrice7plus" | "deposit">,
  pickupAt: string | Date,
  returnAt: string | Date
): RentalQuote {
  const duration = calculateRentalDuration(pickupAt, returnAt);
  
  // Tiered pricing: use dailyPrice1to6 for 1-6 days, dailyPrice7plus for 7+ days
  // Fallback to dailyPrice if tiered prices are not set
  const dailyPrice1to6 = toMoney(car.dailyPrice1to6);
  const dailyPrice7plus = toMoney(car.dailyPrice7plus);
  const fallbackDailyPrice = toMoney(car.dailyPrice);
  
  const price1to6 = dailyPrice1to6 > 0 ? dailyPrice1to6 : fallbackDailyPrice;
  const price7plus = dailyPrice7plus > 0 ? dailyPrice7plus : fallbackDailyPrice;

  // Calculate total based on duration
  let total = 0;
  if (duration.days <= 6) {
    total = price1to6 * duration.days;
  } else {
    // First 6 days at 1-6 rate, remaining at 7+ rate
    total = price1to6 * 6 + price7plus * (duration.days - 6);
  }

  return {
    ...duration,
    dailyPrice: price1to6,
    dailyPrice7plus: price7plus,
    deposit: toMoney(car.deposit),
    total: roundMoney(total),
  };
}
