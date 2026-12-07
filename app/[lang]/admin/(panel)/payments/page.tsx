import { CreditCard, Wallet } from "lucide-react";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatDateTime } from "@/lib/utils";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Table,
  TD,
  TH,
  TR,
  inputClass,
} from "@/components/admin/ui";
import PaymentForm from "@/components/admin/payments/PaymentForm";
import { AdminPrice } from "@/components/admin/Currency";

export const dynamic = "force-dynamic";

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function AdminPaymentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "payments");
  const t = dict.payments;

  const raw = await searchParams;
  const q = (first(raw.q) ?? "").trim().slice(0, 60);

  const where: Prisma.PaymentWhereInput = {
    status: "PAID",
    ...(q
      ? {
          OR: [
            { reference: { contains: q } },
            { booking: { publicRef: { contains: q } } },
            { booking: { customerName: { contains: q } } },
          ],
        }
      : {}),
  };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [payments, total, today, openBookings] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        booking: {
          select: { id: true, publicRef: true, customerName: true },
        },
      },
      orderBy: { paidAt: "desc" },
      take: 100,
    }),
    prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.payment.aggregate({
      where: { status: "PAID", paidAt: { gte: todayStart } },
      _sum: { amount: true },
    }),
    prisma.booking.findMany({
      where: { status: { notIn: ["CANCELLED", "REJECTED"] } },
      select: {
        id: true,
        publicRef: true,
        customerName: true,
        totalPrice: true,
        payments: { where: { status: "PAID" }, select: { amount: true } },
      },
      orderBy: { pickupAt: "asc" },
    }),
  ]);

  const options = openBookings
    .map((booking) => {
      const paid = booking.payments.reduce((sum, row) => sum + Number(row.amount), 0);
      return {
        id: booking.id,
        label: `${booking.publicRef} — ${booking.customerName}`,
        balance: Math.round((Number(booking.totalPrice) - paid) * 100) / 100,
      };
    })
    .filter((booking) => booking.balance > 0.005);

  const money = (value: number) => <AdminPrice amount={value} lang={lang} />;

  const kpis = [
    { label: t.totals.collected, value: money(Number(total._sum.amount ?? 0)) },
    { label: t.totals.today, value: money(Number(today._sum.amount ?? 0)) },
    {
      label: t.totals.pending,
      value: String(options.length),
      hint: t.totals.count.replace("{count}", String(total._count._all)),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t.title}
        description={t.subtitle}
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-admin-line bg-admin-surface px-3 py-2 text-xs text-admin-muted">
            <Wallet className="h-4 w-4 text-admin-gold-ink" aria-hidden />
            {money(Number(total._sum.amount ?? 0))}
          </span>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="px-4 py-3">
            <p className="text-[11px] font-medium text-admin-muted">{kpi.label}</p>
            <p className="mt-1 truncate text-lg font-bold text-admin-ink">{kpi.value}</p>
            {kpi.hint ? <p className="mt-0.5 text-[10.5px] text-admin-muted-2">{kpi.hint}</p> : null}
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <PaymentForm lang={lang} options={options} />
        </div>

        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-line px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-admin-ink">
              <CreditCard className="h-4 w-4 text-admin-gold-ink" aria-hidden />
              {t.title}
            </h2>
            <form method="get" className="flex items-center gap-2">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder={t.filters.search}
                className={`${inputClass} h-8 w-48 py-1 text-xs`}
              />
              <button
                type="submit"
                className="h-8 rounded-lg bg-admin-ink px-2.5 text-[11px] font-semibold text-admin-surface"
              >
                {t.filters.apply}
              </button>
            </form>
          </div>

          {payments.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={CreditCard}
                title={t.empty.title}
                description={t.empty.description}
              />
            </div>
          ) : (
            <Table>
              <thead>
                <TR>
                  <TH>{t.table.date}</TH>
                  <TH>{t.table.booking}</TH>
                  <TH>{t.table.customer}</TH>
                  <TH>{t.table.method}</TH>
                  <TH className="text-end">{t.table.amount}</TH>
                </TR>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <TR key={payment.id}>
                    <TD className="whitespace-nowrap text-[11px] text-admin-muted">
                      {formatDateTime(payment.paidAt, lang)}
                    </TD>
                    <TD>
                      <span dir="ltr" className="font-mono text-[11px] text-admin-ink">
                        {payment.booking.publicRef}
                      </span>
                      {payment.reference ? (
                        <span className="mt-0.5 block text-[10px] text-admin-muted-2" dir="ltr">
                          {payment.reference}
                        </span>
                      ) : null}
                    </TD>
                    <TD className="text-xs text-admin-ink">{payment.booking.customerName}</TD>
                    <TD>
                      <Badge tone="neutral">{tEnum(dict, "paymentMethod", payment.method)}</Badge>
                    </TD>
                    <TD className="whitespace-nowrap text-end text-xs font-semibold text-admin-ink">
                      {money(Number(payment.amount))}
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
