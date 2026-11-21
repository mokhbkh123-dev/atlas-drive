/**
 * Props handed to the agenda by the reservations page. Everything is already
 * plain data (money converted, dates as ISO strings) so nothing reaches the
 * client with a Prisma Decimal or a function.
 */

import type { PaymentState } from "@/components/admin/bookings/types";

export type AgendaCar = {
  id: string;
  label: string;
  model: string;
  plate: string | null;
  image: string | null;
  archived: boolean;
  /** AVAILABLE | RENTED | MAINTENANCE | UNAVAILABLE */
  operationalStatus: string;
  agency: string | null;
};

export type AgendaBooking = {
  id: string;
  ref: string;
  carId: string;
  /** BookingStatus */
  status: string;
  /** BookingSource */
  source: string;
  startIso: string;
  endIso: string;
  days: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  /** From the linked customer record, when the booking has one. */
  licence: string | null;
  customerNotes: string | null;
  pickupLocation: string;
  returnLocation: string;
  carLabel: string;
  carModel: string;
  plate: string | null;
  dailyPrice: number;
  extrasTotal: number;
  discount: number;
  deposit: number;
  total: number;
  /** Sum of payments actually recorded as PAID — never the contracted total. */
  paid: number;
  /** Derived from recorded payments only. */
  payment: PaymentState;
  contract: { id: string; number: string; status: string } | null;
  invoice: { id: string; number: string } | null;
  createdIso: string;
};

export type AgendaMaintenance = {
  id: string;
  carId: string;
  /** MaintenanceType enum value */
  type: string;
  /** SCHEDULED | IN_PROGRESS | COMPLETED | CANCELLED */
  status: string;
  startIso: string;
  endIso: string;
  provider: string | null;
};

export type AgendaAgency = { id: string; name: string };
