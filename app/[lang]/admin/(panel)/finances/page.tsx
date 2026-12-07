import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Scale, Wallet } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatDate } from "@/lib/utils";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Table,
  TD,
  TH,
  TR,
} from "@/components/admin/ui";
import ExpenseForm from "@/components/admin/finances/ExpenseForm";
import { AdminPrice } from "@/components/admin/Currency";

export const dynamic = "force-dynamic";

const PERIODS = ["all", "thisMonth", "last3", "thisYear"] as const;
type Period = (typeof PERIODS)[number];

function periodStart(period: Period, now: Date): Date | null {
  if (period === "thisMonth") return new Date(now.getFullYear(), now.getMonth(), 1);
  if (period === "last3") return new Date(now.getFullYear(), now.getMonth() - 2, 1);
  if (period === "thisYear") return new Date(now.getFullYear(), 0, 1);
  return null;
}

export default async function AdminFinancesPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "finances");
  const t = dict.expenses;

  const raw = await searchParams;
  const rawPeriod = Array.isArray(raw.period) ? raw.period[0] : raw.period;
  const period: Period = PERIODS.includes(rawPeriod as Period)
    ? (rawPeriod as Period)
    : "all";

  const now = new Date();
  const start = periodStart(period, now);
  const dateFilter = start ? { gte: start } : undefined;

  const [revenue, expenseSum, expenses, cars] = await Promise.all([
    prisma.payment.aggregate({
      where: { status: "PAID", ...(dateFilter ? { paidAt: dateFilter } : {}) },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: dateFilter ? { date: dateFilter } : {},
      _sum: { amount: true },
    }),
    prisma.expense.findMany({
      where: dateFilter ? { date: dateFilter } : {},
      include: { car: { select: { name: true, brand: true, model: true } } },
      orderBy: { date: "desc" },
      take: 50,
    }),
    prisma.car.findMany({
      where: { status: { not: "ARCHIVED" } },
      select: { id: true, name: true, brand: true, model: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const revenueValue = Number(revenue._sum.amount ?? 0);
  const expenseValue = Number(expenseSum._sum.amount ?? 0);
  const net = revenueValue - expenseValue;
  const money = (value: number) => <AdminPrice amount={value} lang={lang} />;

  const kpis = [
    {
      key: "revenue",
      label: t.kpi.revenue,
      hint: t.kpi.revenueHint,
      value: money(revenueValue),
      icon: ArrowUpRight,
      tone: "text-admin-success-ink",
    },
    {
      key: "expenses",
      label: t.kpi.expenses,
      hint: t.kpi.expensesHint,
      value: money(expenseValue),
      icon: ArrowDownRight,
      tone: "text-admin-danger-ink",
    },
    {
      key: "net",
      label: t.kpi.net,
      hint: t.kpi.netHint,
      value: money(net),
      icon: Scale,
      tone: net >= 0 ? "text-admin-ink" : "text-admin-danger-ink",
    },
  ];

  const carLabel = (car: { name: string; brand: string; model: string }) =>
    car.name || `${car.brand} ${car.model}`;

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} description={t.subtitle} />

      <div className="flex flex-wrap items-center gap-1.5">
        {PERIODS.map((value) => (
          <Link
            key={value}
            href={value === "all" ? `/${lang}/admin/finances` : `/${lang}/admin/finances?period=${value}`}
            className={
              value === period
                ? "rounded-lg bg-admin-ink px-3 py-1.5 text-[11px] font-semibold text-admin-surface"
                : "rounded-lg border border-admin-line bg-admin-surface px-3 py-1.5 text-[11px] font-medium text-admin-muted hover:text-admin-ink"
            }
          >
            {t.period[value]}
          </Link>
        ))}
        <Link
          href={`/${lang}/admin/payments`}
          className="ms-auto text-[11px] font-semibold text-admin-gold-ink hover:underline"
        >
          {dict.payments.title} →
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.key} className="px-4 py-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-admin-muted">{kpi.label}</p>
                <p className={`mt-1 truncate text-lg font-bold ${kpi.tone}`}>{kpi.value}</p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-admin-gold-soft text-admin-gold-ink">
                <kpi.icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="mt-1 text-[10.5px] text-admin-muted-2">{kpi.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <ExpenseForm
            lang={lang}
            cars={cars.map((car) => ({ id: car.id, label: carLabel(car) }))}
          />
        </div>

        <Card className="overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-admin-line px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-admin-ink">
              <Wallet className="h-4 w-4 text-admin-gold-ink" aria-hidden />
              {t.table.title}
            </h2>
            <span className="text-[11px] text-admin-muted-2">
              {money(expenseValue)}
            </span>
          </div>

          {expenses.length === 0 ? (
            <div className="p-4">
              <EmptyState icon={Wallet} title={t.empty.title} description={t.empty.description} />
            </div>
          ) : (
            <Table>
              <thead>
                <TR>
                  <TH>{t.table.date}</TH>
                  <TH>{t.table.category}</TH>
                  <TH>{t.table.description}</TH>
                  <TH>{t.table.car}</TH>
                  <TH className="text-end">{t.table.amount}</TH>
                </TR>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <TR key={expense.id}>
                    <TD className="whitespace-nowrap text-[11px] text-admin-muted">
                      {formatDate(expense.date, lang)}
                    </TD>
                    <TD>
                      <Badge tone="neutral">
                        {tEnum(dict, "expenseCategory", expense.category)}
                      </Badge>
                    </TD>
                    <TD className="max-w-[220px] truncate text-xs text-admin-ink">
                      {expense.description}
                      {expense.supplier ? (
                        <span className="mt-0.5 block text-[10px] text-admin-muted-2">
                          {expense.supplier}
                        </span>
                      ) : null}
                    </TD>
                    <TD className="text-[11px] text-admin-muted">
                      {expense.car ? carLabel(expense.car) : "—"}
                    </TD>
                    <TD className="whitespace-nowrap text-end text-xs font-semibold text-admin-ink">
                      {money(Number(expense.amount))}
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
