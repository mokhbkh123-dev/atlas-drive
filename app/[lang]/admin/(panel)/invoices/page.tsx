import Link from "next/link";
import { FileText } from "lucide-react";
import type { InvoiceStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { Badge, Card, EmptyState, Table, TD, TH, TR, inputClass, type BadgeTone } from "@/components/admin/ui";
import { AdminPrice } from "@/components/admin/Currency";

export const dynamic = "force-dynamic";

const STATUSES: InvoiceStatus[] = ["ISSUED", "PAID", "VOID"];

const statusTone: Record<InvoiceStatus, BadgeTone> = {
  DRAFT: "neutral",
  ISSUED: "navy",
  PAID: "success",
  VOID: "danger",
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function AdminInvoicesPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "invoices");

  const t = dict.invoices;
  const raw = await searchParams;
  const statusParam = first(raw.status);
  const status = STATUSES.includes(statusParam as InvoiceStatus)
    ? (statusParam as InvoiceStatus)
    : undefined;
  const q = (first(raw.q) ?? "").trim().slice(0, 60);

  const where: Prisma.InvoiceWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { number: { contains: q } },
            { booking: { customerName: { contains: q } } },
            { booking: { publicRef: { contains: q } } },
          ],
        }
      : {}),
  };

  const invoices = await prisma.invoice.findMany({
    where,
    include: {
      booking: {
        select: {
          id: true,
          publicRef: true,
          customerName: true,
          payments: { where: { status: "PAID" }, select: { amount: true } },
        },
      },
    },
    orderBy: { issuedAt: "desc" },
  });

  const collected = invoices.reduce(
    (sum, invoice) =>
      sum + invoice.booking.payments.reduce((s, p) => s + Number(p.amount), 0),
    0
  );
  const billed = invoices.reduce((sum, invoice) => sum + Number(invoice.total), 0);

  const isFiltered = Boolean(status || q);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-lg font-semibold text-admin-ink">
          <FileText className="h-5 w-5 text-admin-gold-ink" aria-hidden />
          {t.title}
        </h1>
        <p className="mt-1 max-w-3xl text-xs leading-5 text-admin-muted-2">{t.subtitle}</p>
      </div>

      <form method="get" className="flex flex-wrap items-center gap-2">
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label={t.filters.allStatuses}
          className={`${inputClass} w-auto`}
        >
          <option value="">{t.filters.allStatuses}</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {tEnum(dict, "invoiceStatus", value)}
            </option>
          ))}
        </select>
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={60}
          placeholder={t.filters.search}
          className={`${inputClass} w-56`}
        />
        <button
          type="submit"
          className="rounded-lg bg-admin-gold px-3 py-1.5 text-xs font-semibold text-admin-on-gold hover:bg-admin-gold-light"
        >
          {t.filters.apply}
        </button>
        {isFiltered ? (
          <Link
            href={`/${lang}/admin/invoices`}
            className="rounded-lg border border-admin-border-strong px-3 py-1.5 text-xs text-admin-muted hover:bg-admin-bg"
          >
            {t.filters.reset}
          </Link>
        ) : null}
      </form>

      <p className="text-xs text-admin-muted-2">
        {t.filters.results.replace("{count}", String(invoices.length))}
      </p>

      {invoices.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t.empty.title}
          description={t.empty.description}
        />
      ) : (
        <Card>
          <Table>
            <thead>
              <TR>
                <TH>{t.table.number}</TH>
                <TH>{t.table.booking}</TH>
                <TH>{t.table.customer}</TH>
                <TH>{t.table.issued}</TH>
                <TH className="text-end">{t.table.total}</TH>
                <TH>{t.table.status}</TH>
                <TH />
              </TR>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <TR key={invoice.id}>
                  <TD className="font-mono text-xs text-admin-ink">{invoice.number}</TD>
                  <TD className="font-mono text-xs text-admin-muted">
                    {invoice.booking.publicRef}
                  </TD>
                  <TD className="text-xs text-admin-ink">{invoice.booking.customerName}</TD>
                  <TD className="text-xs text-admin-muted">
                    {formatDate(invoice.issuedAt, lang)}
                  </TD>
                  <TD className="text-end text-xs font-medium text-admin-ink">
                    <AdminPrice amount={Number(invoice.total)} lang={lang} />
                  </TD>
                  <TD>
                    <Badge tone={statusTone[invoice.status]}>
                      {tEnum(dict, "invoiceStatus", invoice.status)}
                    </Badge>
                  </TD>
                  <TD className="text-end">
                    <Link
                      href={`/${lang}/admin/invoices/${invoice.id}`}
                      className="text-xs text-admin-gold-ink hover:underline"
                    >
                      {t.table.details}
                    </Link>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
          <div className="mt-4 grid gap-3 border-t border-admin-line pt-4 text-xs sm:grid-cols-2">
            <div className="flex items-center justify-between">
              <span className="text-admin-muted">{t.document.total}</span>
              <span className="font-medium text-admin-ink"><AdminPrice amount={billed} lang={lang} /></span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-admin-muted">{t.document.paid}</span>
              <span className="font-medium text-admin-ink">
                <AdminPrice amount={collected} lang={lang} />
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
