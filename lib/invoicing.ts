import { prisma } from "@/lib/prisma";
import { readSettings } from "@/lib/settings";
import { getRentalDays, roundMoney, toMoney } from "@/lib/booking-pricing";

/**
 * Invoice rules (spec §9).
 *
 * Numbers are sequential per calendar year — `FAC-2026-0001`. A voided invoice
 * keeps its number: accounting must be able to show the gap is explained, not
 * erased.
 *
 * Amounts are rebuilt from the booking's own snapshot (rate, days, extras,
 * discount), never from a client payload, and the VAT rate only ever comes from
 * the settings the owner filled in. Nothing here assumes a tax rate.
 */

const NUMBER_PREFIX = "FAC";

/** Line kinds are stable identifiers; the printed label comes from the dictionary. */
export type InvoiceLine = {
  kind: "rental" | "extras" | "discount";
  detail: string;
  qty: number;
  unit: number;
  amount: number;
};

export type InvoiceTotals = {
  /** Rental + extras, before the discount, in MAD. */
  subtotal: number;
  /** Positive discount, in MAD. */
  discount: number;
  /** Percentage taken from the settings, never guessed. */
  taxRate: number;
  taxAmount: number;
  /** What the customer owes, VAT included. */
  total: number;
};

/** Decimal columns, numbers and JSON all arrive in different shapes. */
type Money = string | number | null | undefined | { toString(): string };

export type PricedBooking = {
  pickupAt: Date | string;
  returnAt: Date | string;
  dailyPriceSnapshot: Money;
  extrasTotal: Money;
  discount: Money;
  totalPrice: Money;
};

/** `FAC-2026-0007` — zero padding keeps string ordering equal to numeric ordering. */
export function invoiceNumber(year: number, sequence: number): string {
  return `${NUMBER_PREFIX}-${year}-${String(sequence).padStart(4, "0")}`;
}

export function invoiceYearOf(issuedAt: Date): number {
  return issuedAt.getUTCFullYear();
}

/** Next free number for the year of `issuedAt`. */
export async function nextInvoiceNumber(issuedAt: Date = new Date()): Promise<string> {
  const year = invoiceYearOf(issuedAt);
  const prefix = `${NUMBER_PREFIX}-${year}-`;
  const latest = await prisma.invoice.findFirst({
    where: { number: { startsWith: prefix } },
    orderBy: { number: "desc" },
    select: { number: true },
  });
  const sequence = latest ? Number(latest.number.slice(prefix.length)) || 0 : 0;
  return invoiceNumber(year, sequence + 1);
}

/**
 * VAT rate in percent, from the settings. An unset or unparsable value is 0:
 * the agency states its rate, the site never invents one.
 */
export async function invoiceTaxRate(): Promise<number> {
  const stored = await readSettings();
  return parseTaxRate(stored.invoice_tax_rate);
}

export function parseTaxRate(raw: string | undefined | null): number {
  if (raw === undefined || raw === null || !raw.trim()) return 0;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? roundMoney(value) : 0;
}

export function priceInvoice(
  booking: PricedBooking,
  carLabel: string,
  taxRate: number
): { lines: InvoiceLine[]; totals: InvoiceTotals; days: number } {
  const days = getRentalDays(booking.pickupAt, booking.returnAt);
  const rental = roundMoney(toMoney(booking.dailyPriceSnapshot) * days);
  const extras = toMoney(booking.extrasTotal);
  const discount = toMoney(booking.discount);

  const subtotal = roundMoney(rental + extras);
  const net = roundMoney(subtotal - discount);
  const taxAmount = roundMoney((net * taxRate) / 100);

  const lines: InvoiceLine[] = [
    {
      kind: "rental",
      detail: carLabel,
      qty: days,
      unit: toMoney(booking.dailyPriceSnapshot),
      amount: rental,
    },
  ];
  if (extras > 0) {
    lines.push({ kind: "extras", detail: "", qty: 1, unit: extras, amount: extras });
  }
  if (discount > 0) {
    lines.push({ kind: "discount", detail: "", qty: 1, unit: -discount, amount: -discount });
  }

  return {
    lines,
    days,
    totals: {
      subtotal,
      discount,
      taxRate,
      taxAmount,
      total: roundMoney(net + taxAmount),
    },
  };
}

/**
 * The amount agreed with the customer, VAT excluded. An invoice is only issued
 * when the billing detail still adds up to it, so a manually edited booking can
 * never be re-priced silently by the invoice.
 */
export function totalsMatchBooking(
  totals: InvoiceTotals,
  booking: Pick<PricedBooking, "totalPrice">
): boolean {
  const net = roundMoney(totals.subtotal - totals.discount);
  return Math.abs(net - toMoney(booking.totalPrice)) <= 0.001;
}
