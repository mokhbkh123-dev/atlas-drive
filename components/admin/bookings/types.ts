import type { BookingSource, BookingStatus } from "@prisma/client";

export type PaymentState = "paid" | "partial" | "unpaid" | "refunded";

/** One row of the reservation list; everything the table, the side panel and
 * the status actions need, already serialised for the client. */
export type ReservationRow = {
  id: string;
  ref: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  customerNotes: string | null;
  licence: string | null;
  carId: string;
  carLabel: string;
  carModel: string;
  plate: string | null;
  image: string | null;
  pickupIso: string;
  returnIso: string;
  days: number;
  dailyPrice: number;
  extrasTotal: number;
  discount: number;
  deposit: number;
  total: number;
  paid: number;
  payment: PaymentState;
  status: BookingStatus;
  source: BookingSource;
  pickupLocation: string;
  returnLocation: string;
  createdIso: string;
  invoice: { id: string; number: string } | null;
  contract: { id: string; number: string; status: string } | null;
};

export type KpiKey = "total" | "confirmed" | "pending" | "cancelled";

export type ReservationStats = {
  counts: Record<KpiKey, number>;
  /** Real monthly counts over the last six months, oldest first. */
  series: Record<KpiKey, number[]>;
  /** Created-this-month vs previous month, null when the baseline is zero. */
  trend: { percent: number; direction: "up" | "down" | "flat" } | null;
};
