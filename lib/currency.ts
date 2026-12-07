export const DEFAULT_CURRENCY = "EUR" as const;

export const currencies = ["EUR", "MAD", "USD"] as const;

export type Currency = (typeof currencies)[number];

export const currencyOptions: { value: Currency; label: string; shortLabel: string }[] = [
  { value: "EUR", label: "EUR € — Euro (par défaut)", shortLabel: "EUR €" },
  { value: "MAD", label: "MAD DH — Dirham marocain", shortLabel: "MAD DH" },
  { value: "USD", label: "USD $ — Dollar américain", shortLabel: "USD $" },
];

// Catalogue and accounting values stay in MAD; these rates only affect display.
export const madPerCurrency: Record<Currency, number> = {
  MAD: 1,
  EUR: 10.8,
  USD: 9.2,
};

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (currencies as readonly string[]).includes(value);
}

export function convertFromMad(amount: number, currency: Currency): number {
  return amount / madPerCurrency[currency];
}

/**
 * Stored values are MAD; documents that must be printed in the primary currency
 * (invoices, contracts) convert MAD → EUR before formatting so the printed
 * figure matches what the admin/public UI shows by default.
 */
export function madToEur(amountMad: number): number {
  return amountMad / madPerCurrency.EUR;
}
