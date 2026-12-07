import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { readSettings } from "@/lib/settings";
import { renderInvoicePdf } from "@/lib/invoice-pdf";
import type { InvoiceLine } from "@/lib/invoicing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** `items` is JSON written by the issue route; read it defensively. */
function parseLines(raw: string | null): InvoiceLine[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is InvoiceLine =>
        !!line &&
        typeof line === "object" &&
        typeof (line as InvoiceLine).kind === "string" &&
        typeof (line as InvoiceLine).amount === "number"
    );
  } catch {
    return [];
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("invoices");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      booking: { include: { car: true, payments: true } },
    },
  });
  if (!invoice) {
    return NextResponse.json(
      { error: "Facture introuvable", code: "INVOICE_NOT_FOUND" },
      { status: 404 }
    );
  }

  const paid = invoice.booking.payments.filter((payment) => payment.status === "PAID");
  const refunded = invoice.booking.payments.filter(
    (payment) => payment.status === "REFUNDED" || payment.status === "PARTIAL_REFUND"
  );
  const collected = paid.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const refundedTotal = refunded.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const settings = await readSettings();

  try {
    const pdf = await renderInvoicePdf({
      number: invoice.number,
      status: invoice.status,
      issuedAt: invoice.issuedAt,
      booking: {
        publicRef: invoice.booking.publicRef,
        customerName: invoice.booking.customerName,
        customerPhone: invoice.booking.customerPhone,
        customerEmail: invoice.booking.customerEmail,
        pickupAt: invoice.booking.pickupAt,
        returnAt: invoice.booking.returnAt,
        carLabel:
          invoice.booking.car.name ||
          `${invoice.booking.car.brand} ${invoice.booking.car.model}`,
      },
      lines: parseLines(invoice.items),
      subtotal: Number(invoice.subtotal),
      discount: Number(invoice.discount),
      taxRate: Number(invoice.taxRate),
      taxAmount: Number(invoice.taxAmount),
      total: Number(invoice.total),
      collected,
      refunded: refundedTotal,
      company: {
        name: "Nombre Cars",
        address: settings.contact_address,
        email: settings.contact_email,
        phone: settings.whatsapp_number,
        hours: settings.contact_hours,
      },
    });

    const inline = req.nextUrl.searchParams.get("inline") === "1";
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${invoice.number}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Invoice PDF error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la génération du PDF", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
