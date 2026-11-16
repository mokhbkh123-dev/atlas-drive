import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { readSettings, settingOr } from "@/lib/settings";
import type { InvoiceLine } from "@/lib/invoicing";
import InvoiceStatusActions from "./InvoiceStatusActions";

export const dynamic = "force-dynamic";

/** The `items` column is free JSON written by the issue route; read it defensively. */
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
    include: {
      booking: {
        include: {
          car: true,
          payments: { where: { status: "PAID" }, orderBy: { paidAt: "desc" } },
        },
      },
    },
  });
  if (!invoice) notFound();

  const t = dict.invoices;
  const d = t.document;
  const settings = await readSettings();
  const lines = parseLines(invoice.items);
  const collected = invoice.booking.payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );
  const remaining = Number(invoice.total) - collected;
  const carLabel =
    invoice.booking.car.name ||
    `${invoice.booking.car.brand} ${invoice.booking.car.model}`;

  const money = (value: number) => formatCurrency(value, lang);
  const rowKind = (kind: InvoiceLine["kind"]) =>
    kind in d.kinds ? d.kinds[kind] : kind;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/${lang}/admin/invoices`}
          className="inline-flex items-center gap-2 text-xs text-admin-muted hover:text-admin-gold"
        >
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          {d.back}
        </Link>
        <span className="font-mono text-xs text-admin-muted-2">{invoice.number}</span>
      </div>

      {/* Paper document: white on screen and in print, so the file keeps its own
          identity instead of borrowing the panel theme. */}
      <article
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="mx-auto w-full max-w-3xl rounded-xl border border-admin-line bg-white p-6 text-[#101418] sm:p-8 print:max-w-none print:rounded-none print:border-0 print:p-0"
      >
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d5dae0] pb-5">
          <div>
            <img
              src="/brand/gestcar-logo.png"
              alt="GESTCAR"
              width={196}
              height={100}
              className="h-11 w-auto"
            />
            <p className="mt-1 text-xs text-[#5a6570]">
              {settingOr(settings, "contact_address", dict.contact.addressValue)}
            </p>
            <p className="mt-0.5 text-xs text-[#5a6570]">
              {settingOr(settings, "contact_email", dict.contact.emailValue)} ·{" "}
              {settingOr(settings, "contact_hours", dict.contact.hoursValue)}
            </p>
          </div>
          <div className="text-end">
            <h1 className="text-xl font-semibold">{t.title}</h1>
            <p className="mt-1 font-mono text-sm">{invoice.number}</p>
            <p className="mt-1 text-xs text-[#5a6570]">
              {d.issued} {formatDate(invoice.issuedAt, lang)}
            </p>
            <p className="mt-1 text-xs text-[#5a6570]">
              {tEnum(dict, "invoiceStatus", invoice.status)}
            </p>
          </div>
        </header>

        <section className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4a5560]">
              {d.billTo}
            </p>
            <p className="mt-1 text-sm font-medium">{invoice.booking.customerName}</p>
            <p className="text-xs text-[#5a6570]">{invoice.booking.customerPhone}</p>
            {invoice.booking.customerEmail ? (
              <p className="text-xs text-[#5a6570]">{invoice.booking.customerEmail}</p>
            ) : null}
          </div>
          <div className="sm:text-end">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4a5560]">
              {t.table.booking}
            </p>
            <p className="mt-1 font-mono text-sm">{invoice.booking.publicRef}</p>
            <p className="mt-1 text-xs text-[#5a6570]">
              {d.vehicle}: {carLabel}
            </p>
            <p className="text-xs text-[#5a6570]">
              {d.period}: {formatDateTime(invoice.booking.pickupAt, lang)} —{" "}
              {formatDateTime(invoice.booking.returnAt, lang)}
            </p>
          </div>
        </section>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-[#d5dae0] text-[11px] uppercase tracking-wide text-[#4a5560]">
              <th className="py-2 text-start font-semibold">{d.lines.description}</th>
              <th className="py-2 text-center font-semibold">{d.lines.qty}</th>
              <th className="py-2 text-end font-semibold">{d.lines.unit}</th>
              <th className="py-2 text-end font-semibold">{d.lines.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eceff2]">
            {lines.map((line, index) => (
              <tr key={`${line.kind}-${index}`}>
                <td className="py-2.5">
                  <span>{rowKind(line.kind)}</span>
                  {line.detail ? (
                    <span className="ms-2 text-xs text-[#5a6570]">{line.detail}</span>
                  ) : null}
                </td>
                <td className="py-2.5 text-center text-xs">{line.qty}</td>
                <td className="py-2.5 text-end text-xs">{money(line.unit)}</td>
                <td className="py-2.5 text-end font-medium">{money(line.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-5 space-y-1.5 border-t border-[#d5dae0] pt-4 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-[#5a6570]">{d.subtotal}</dt>
            <dd>{money(Number(invoice.subtotal))}</dd>
          </div>
          {Number(invoice.discount) > 0 ? (
            <div className="flex items-center justify-between">
              <dt className="text-[#5a6570]">{d.discount}</dt>
              <dd>-{money(Number(invoice.discount))}</dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between">
            <dt className="text-[#5a6570]">{d.net}</dt>
            <dd>{money(Number(invoice.subtotal) - Number(invoice.discount))}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#5a6570]">
              {d.tax} ({Number(invoice.taxRate)} %)
            </dt>
            <dd>{money(Number(invoice.taxAmount))}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-[#d5dae0] pt-2 text-base font-semibold">
            <dt>{d.total}</dt>
            <dd>{money(Number(invoice.total))}</dd>
          </div>
        </dl>

        {Number(invoice.taxRate) === 0 ? (
          <p className="mt-3 text-xs text-[#5a6570]">{d.noTaxRate}</p>
        ) : null}

        <section className="mt-6 grid gap-4 border-t border-[#d5dae0] pt-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4a5560]">
              {d.payments}
            </p>
            {invoice.booking.payments.length === 0 ? (
              <p className="mt-1 text-xs text-[#5a6570]">{d.noPayments}</p>
            ) : (
              <ul className="mt-1 space-y-1 text-xs text-[#5a6570]">
                {invoice.booking.payments.map((payment) => (
                  <li key={payment.id} className="flex items-center justify-between gap-3">
                    <span>{formatDate(payment.paidAt, lang)}</span>
                    <span>{tEnum(dict, "paymentMethod", payment.method)}</span>
                    <span className="text-[#101418]">{money(Number(payment.amount))}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <dl className="space-y-1 sm:text-end">
            <div className="flex items-center justify-between">
              <dt className="text-[#5a6570]">{d.paid}</dt>
              <dd>{money(collected)}</dd>
            </div>
            {invoice.status !== "VOID" && remaining > 0.001 ? (
              <div className="flex items-center justify-between font-semibold">
                <dt>{d.remaining}</dt>
                <dd>{money(remaining)}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <p className="mt-6 text-[11px] text-[#5a6570]">{d.vehicleOnly}</p>
      </article>

      <div className="print:hidden">
        <InvoiceStatusActions
          lang={lang}
          invoiceId={invoice.id}
          status={invoice.status}
        />
      </div>
    </div>
  );
}
