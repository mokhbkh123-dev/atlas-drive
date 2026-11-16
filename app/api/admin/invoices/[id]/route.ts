import { NextRequest, NextResponse } from "next/server";
import type { InvoiceStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";

/**
 * Status changes an owner can make from the invoice document. VOID keeps the
 * sequential number on purpose — the gap must stay explainable (spec §9).
 */
const STATUSES: InvoiceStatus[] = ["ISSUED", "PAID", "VOID"];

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

  const status = (body as { status?: unknown })?.status;
  if (typeof status !== "string" || !STATUSES.includes(status as InvoiceStatus)) {
    return NextResponse.json(
      { error: "Statut de facture invalide", code: "INVALID_INVOICE_STATUS" },
      { status: 400 }
    );
  }

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!invoice) {
      return NextResponse.json(
        { error: "Facture introuvable", code: "INVOICE_NOT_FOUND" },
        { status: 404 }
      );
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        status: status as InvoiceStatus,
        // The payment date is only meaningful while the invoice is PAID.
        paidAt: status === "PAID" ? new Date() : null,
      },
      select: { id: true, number: true, status: true, paidAt: true },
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
