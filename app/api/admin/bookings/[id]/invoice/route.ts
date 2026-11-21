import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import {
  invoiceTaxRate,
  nextInvoiceNumber,
  priceInvoice,
  totalsMatchBooking,
} from "@/lib/invoicing";

/** Bookings that produced no service cannot be invoiced. */
const CLOSED_STATUSES = ["REJECTED", "CANCELLED"];

/** Two requests racing on the same year-end cannot both take the same number. */
const NUMBER_ATTEMPTS = 3;

/** Optional rate typed by the owner when issuing; otherwise the settings default. */
function optionalTaxRate(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return null;
  return Math.round((parsed + Number.EPSILON) * 100) / 100;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("invoices");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  let requestedTaxRate: number | null | undefined;
  try {
    const raw = await req.text();
    if (raw.trim()) {
      const body = JSON.parse(raw) as { taxRate?: unknown };
      requestedTaxRate = optionalTaxRate(body.taxRate);
    }
  } catch {
    return NextResponse.json(
      { error: "Corps JSON invalide", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }
  if (requestedTaxRate === null) {
    return NextResponse.json(
      { error: "Taux de TVA invalide (0 à 100)", code: "INVALID_TAX_RATE" },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.invoice.findUnique({
      where: { bookingId: id },
      select: { id: true, number: true },
    });
    if (existing) {
      // Issuing twice must not consume a second number.
      return NextResponse.json({ success: true, invoice: existing, reused: true });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { car: true },
    });
    if (!booking) {
      return NextResponse.json(
        { error: "Réservation introuvable", code: "BOOKING_NOT_FOUND" },
        { status: 404 }
      );
    }
    if (CLOSED_STATUSES.includes(booking.status)) {
      return NextResponse.json(
        { error: "Réservation annulée", code: "INVOICE_NOT_ALLOWED" },
        { status: 400 }
      );
    }

    const carLabel = booking.car.name || `${booking.car.brand} ${booking.car.model}`;
    const taxRate = requestedTaxRate ?? (await invoiceTaxRate());
    const priced = priceInvoice(booking, carLabel, taxRate);

    if (!totalsMatchBooking(priced.totals, booking)) {
      return NextResponse.json(
        {
          error:
            `Le détail facturé (${priced.totals.subtotal - priced.totals.discount} MAD HT) ` +
            `ne correspond plus au total de la réservation (${Number(booking.totalPrice)} MAD)`,
          code: "INVOICE_AMOUNT_MISMATCH",
        },
        { status: 409 }
      );
    }

    for (let attempt = 0; attempt < NUMBER_ATTEMPTS; attempt += 1) {
      const number = await nextInvoiceNumber();
      try {
        const invoice = await prisma.invoice.create({
          data: {
            number,
            bookingId: booking.id,
            status: "ISSUED",
            subtotal: priced.totals.subtotal,
            discount: priced.totals.discount,
            taxRate: priced.totals.taxRate,
            taxAmount: priced.totals.taxAmount,
            total: priced.totals.total,
            items: JSON.stringify(priced.lines),
            issuedAt: new Date(),
          },
          select: { id: true, number: true },
        });
        return NextResponse.json({ success: true, invoice }, { status: 201 });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002" &&
          attempt < NUMBER_ATTEMPTS - 1
        ) {
          continue;
        }
        throw error;
      }
    }

    return NextResponse.json(
      { error: "Numérotation des factures occupée", code: "SERVER_ERROR" },
      { status: 409 }
    );
  } catch (error) {
    console.error("Issue invoice error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
