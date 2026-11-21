import { NextRequest, NextResponse } from "next/server";
import type { InvoiceStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { roundMoney } from "@/lib/booking-pricing";

/**
 * Status changes an owner can make from the invoice document. VOID keeps the
 * sequential number on purpose — the gap must stay explainable (spec §9).
 */
const STATUSES: InvoiceStatus[] = ["ISSUED", "PAID", "VOID"];

/** The VAT rate is stated by the owner for this invoice only; never assumed. */
function readTaxRate(value: unknown): number | null {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : NaN;
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return null;
  return roundMoney(parsed);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("invoices");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Corps JSON invalide", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }

  const payload = (body ?? {}) as { status?: unknown; taxRate?: unknown };
  const hasStatus = payload.status !== undefined;
  const hasTaxRate = payload.taxRate !== undefined;

  if (!hasStatus && !hasTaxRate) {
    return NextResponse.json(
      { error: "Aucune modification demandée", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }

  if (hasStatus && (typeof payload.status !== "string" || !STATUSES.includes(payload.status as InvoiceStatus))) {
    return NextResponse.json(
      { error: "Statut de facture invalide", code: "INVALID_INVOICE_STATUS" },
      { status: 400 }
    );
  }

  const taxRate = hasTaxRate ? readTaxRate(payload.taxRate) : null;
  if (hasTaxRate && taxRate === null) {
    return NextResponse.json(
      { error: "Taux de TVA invalide (0 à 100)", code: "INVALID_TAX_RATE" },
      { status: 400 }
    );
  }

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      select: { id: true, status: true, subtotal: true, discount: true },
    });
    if (!invoice) {
      return NextResponse.json(
        { error: "Facture introuvable", code: "INVOICE_NOT_FOUND" },
        { status: 404 }
      );
    }

    const data: {
      status?: InvoiceStatus;
      paidAt?: Date | null;
      taxRate?: number;
      taxAmount?: number;
      total?: number;
    } = {};

    if (hasStatus) {
      data.status = payload.status as InvoiceStatus;
      // The payment date is only meaningful while the invoice is PAID.
      data.paidAt = data.status === "PAID" ? new Date() : null;
    }

    if (hasTaxRate && taxRate !== null) {
      const net = roundMoney(Number(invoice.subtotal) - Number(invoice.discount));
      const taxAmount = roundMoney((net * taxRate) / 100);
      data.taxRate = taxRate;
      data.taxAmount = taxAmount;
      data.total = roundMoney(net + taxAmount);
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data,
      select: {
        id: true,
        number: true,
        status: true,
        taxRate: true,
        taxAmount: true,
        total: true,
        paidAt: true,
      },
    });

    return NextResponse.json({ success: true, invoice: updated });
  } catch (error) {
    console.error("Update invoice error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
