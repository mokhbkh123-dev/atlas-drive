import type { Currency } from "@/lib/currency";

export type CurrencyRateSnapshot = {
  rates: Record<Currency, number>;
  dates: Record<Currency, string | null>;
  fetchedAt: string;
  stale: boolean;
  source: string;
};

export const FALLBACK_CURRENCY_RATES: CurrencyRateSnapshot = {
  rates: { EUR: 1, MAD: 10.9866, USD: 1.0957 },
  dates: { EUR: null, MAD: "2026-11-26", USD: "2026-11-27" },
  fetchedAt: "2026-11-30T10:06:18.000Z",
  stale: false,
  source: "Bank Al-Maghrib / BCE via Frankfurter",
};

export function isCurrencyRateSnapshot(value: unknown): value is CurrencyRateSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Partial<CurrencyRateSnapshot>;
  if (!snapshot.rates || !snapshot.dates || typeof snapshot.fetchedAt !== "string") return false;
  if (!Number.isFinite(Date.parse(snapshot.fetchedAt))) return false;
  if (typeof snapshot.stale !== "boolean" || typeof snapshot.source !== "string") return false;

  return (["EUR", "MAD", "USD"] as const).every((currency) => {
    const rate = snapshot.rates?.[currency];
    const date = snapshot.dates?.[currency];
    return (
      typeof rate === "number" &&
      Number.isFinite(rate) &&
      rate > 0 &&
      (date === null || (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)))
    );
  });
}
