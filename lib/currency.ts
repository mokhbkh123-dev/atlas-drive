export const DEFAULT_CURRENCY = "EUR" as const;

export const currencies = ["EUR", "MAD", "USD"] as const;

export type Currency = (typeof currencies)[number];

export const currencyOptions: { value: Currency; label: string; shortLabel: string }[] = [
  { value: "EUR", label: "EUR € — Euro (devise principale)", shortLabel: "EUR €" },
  { value: "MAD", label: "MAD DH — Dirham marocain", shortLabel: "MAD DH" },
  { value: "USD", label: "USD $ — Dollar américain", shortLabel: "USD $" },
];

// EUR is the native currency: every stored amount is in EUR. When EUR is the
// selected display currency the value is shown as-is. MAD and USD are
// alternative *display* currencies only; a stored EUR value is multiplied by
// these rates to preview it in the chosen currency.
export const rateFromEur: Record<Currency, number> = {
  EUR: 1,
  MAD: 10.8, // 1 EUR = 10.8 MAD
  USD: 1.1739, // 1 EUR = 10.8 / 9.2 USD
};

// Single source of truth for the historical MAD→EUR one-time data migration so
// the migrated database and the live display stay on the same rate.
export const MAD_PER_EUR = 10.8;

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (currencies as readonly string[]).includes(value);
}

/** Convert a stored EUR amount into the requested display currency. */
export function convertFromEur(amountEur: number, currency: Currency): number {
  return amountEur * rateFromEur[currency];
}

/** One-time migration helper: convert a stored MAD amount to EUR. */
export function madToEur(amountMad: number): number {
  return amountMad / MAD_PER_EUR;
}
