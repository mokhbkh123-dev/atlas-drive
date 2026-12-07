import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import InvoicePreview from "./InvoicePreview";
import InvoiceTaxEditor from "./InvoiceTaxEditor";
import InvoiceStatusActions from "./InvoiceStatusActions";

export const dynamic = "force-dynamic";

export default async function AdminInvoicePage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "invoices");

  const { id } = await params;
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    select: {
      id: true,
      number: true,
      status: true,
      taxRate: true,
      subtotal: true,
      discount: true,
      updatedAt: true,
    },
  });
  if (!invoice) notFound();

  const t = dict.invoices;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/${lang}/admin/invoices`}
          className="inline-flex items-center gap-2 text-xs text-admin-muted hover:text-admin-gold-ink"
        >
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          {t.document.back}
        </Link>
        <span className="font-mono text-xs text-admin-muted-2">{invoice.number}</span>
      </div>

      <InvoicePreview
        lang={lang}
        invoiceId={invoice.id}
        number={invoice.number}
        version={invoice.updatedAt.getTime()}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {invoice.status !== "VOID" ? (
          <InvoiceTaxEditor
            lang={lang}
            invoiceId={invoice.id}
            taxRate={Number(invoice.taxRate)}
            subtotal={Number(invoice.subtotal)}
            discount={Number(invoice.discount)}
          />
        ) : null}

        <div className="rounded-xl border border-admin-line bg-admin-surface p-4">
          <h2 className="mb-3 text-sm font-medium text-admin-ink">{t.table.status}</h2>
          <InvoiceStatusActions
            lang={lang}
            invoiceId={invoice.id}
            status={invoice.status}
          />
        </div>
      </div>
    </div>
  );
}
