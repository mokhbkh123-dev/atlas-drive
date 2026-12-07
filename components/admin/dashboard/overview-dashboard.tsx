"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  CalendarRange,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  FilePlus2,
  FileText,
  ReceiptText,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@prisma/client";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { usePublicCurrency } from "@/components/PublicCurrency";
import { cn } from "@/components/admin/ui";
import { can, type ModuleId } from "@/lib/access";
import { getDict, intlLocaleOf, tEnum, type Locale } from "@/i18n";
import { convertFromMad } from "@/lib/currency";
import { formatCurrency, formatDate } from "@/lib/utils";

type FleetStatus = "AVAILABLE" | "RENTED" | "MAINTENANCE" | "UNAVAILABLE";

type Props = {
  lang: Locale;
  role: UserRole;
  range: number;
  rangeChoices: number[];
  kpis: {
    revenue: { total: number; thisMonth: number; delta: number | null };
    bookings: { total: number; thisMonth: number; pending: number; delta: number | null };
    customers: { total: number; thisMonth: number };
    fleet: {
      published: number;
      available: number;
      rented: number;
      maintenance: number;
      unavailable: number;
    };
  };
  monthly: { key: string; start: string; revenue: number; bookings: number }[];
  statusCounts: { status: string; count: number }[];
  totalBookings: number;
  contracts: {
    active: number;
    draft: number;
    completed: number;
    archived: number;
    expiring: number;
  };
  fleetCars: {
    id: string;
    name: string;
    category: string;
    plate: string | null;
    dailyPrice: number;
    image: string | null;
    imageAlt: string;
    status: FleetStatus;
  }[];
  recentBookings: {
    id: string;
    ref: string;
    customer: string;
    car: string;
    pickupAt: string;
    returnAt: string;
    status: string;
    amount: number;
  }[];
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "var(--admin-warning-ink)",
  CONFIRMED: "var(--admin-info)",
  READY_FOR_PICKUP: "var(--admin-chart-teal)",
  IN_PROGRESS: "var(--admin-success)",
  COMPLETED: "var(--admin-neutral)",
  CANCELLED: "var(--admin-danger)",
  REJECTED: "var(--admin-danger-ink)",
};

const STATUS_BADGES: Record<string, string> = {
  PENDING: "bg-admin-warning/15 text-admin-warning-ink",
  CONFIRMED: "bg-admin-info/12 text-admin-info-ink",
  READY_FOR_PICKUP: "bg-admin-chart-teal/12 text-admin-chart-teal-ink",
  IN_PROGRESS: "bg-admin-success/12 text-admin-success-ink",
  COMPLETED: "bg-admin-neutral/12 text-admin-neutral",
  CANCELLED: "bg-admin-danger/12 text-admin-danger-ink",
  REJECTED: "bg-admin-danger/12 text-admin-danger-ink",
};

const FLEET_TONE: Record<FleetStatus, { dot: string; chip: string }> = {
  AVAILABLE: {
    dot: "var(--admin-success)",
    chip: "text-admin-success-ink",
  },
  RENTED: {
    dot: "var(--admin-gold-dark)",
    chip: "text-admin-gold-ink",
  },
  MAINTENANCE: {
    dot: "var(--admin-info)",
    chip: "text-admin-info-ink",
  },
  UNAVAILABLE: {
    dot: "var(--admin-danger)",
    chip: "text-admin-danger-ink",
  },
};

const BANNER_DAY =
  "bg-[linear-gradient(90deg,#f7f8fa_0%,#f7f8fa_36%,rgba(247,248,250,0.94)_48%,rgba(247,248,250,0.6)_62%,rgba(247,248,250,0.12)_78%,rgba(247,248,250,0)_90%)]";
const BANNER_DAY_RTL =
  "rtl:bg-[linear-gradient(270deg,#f7f8fa_0%,#f7f8fa_36%,rgba(247,248,250,0.94)_48%,rgba(247,248,250,0.6)_62%,rgba(247,248,250,0.12)_78%,rgba(247,248,250,0)_90%)]";
const BANNER_NIGHT =
  "dark:bg-[linear-gradient(90deg,#0c1014_0%,#0c1014_36%,rgba(12,16,20,0.94)_48%,rgba(12,16,20,0.62)_62%,rgba(12,16,20,0.2)_78%,rgba(12,16,20,0.05)_90%)]";
const BANNER_NIGHT_RTL =
  "dark:rtl:bg-[linear-gradient(270deg,#0c1014_0%,#0c1014_36%,rgba(12,16,20,0.94)_48%,rgba(12,16,20,0.62)_62%,rgba(12,16,20,0.2)_78%,rgba(12,16,20,0.05)_90%)]";

function compact(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)]",
        className
      )}
    >
      {children}
    </section>
  );
}

function CardHeader({
  icon: Icon,
  title,
  hint,
  action,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-admin-line px-3 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-admin-gold-soft text-admin-gold-ink">
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="truncate text-[13px] font-semibold leading-4 text-admin-ink">{title}</h2>
          <p className="truncate text-[9.5px] leading-3 text-admin-muted-2">{hint}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

function Trend({ value, labels }: { value: number | null; labels: { flat: string } }) {
  if (value === null) {
    return <p className="truncate text-[10px] text-admin-muted-2">{labels.flat}</p>;
  }
  const positive = value >= 0;
  return (
    <p
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold",
        positive ? "text-admin-success-ink" : "text-admin-danger-ink"
      )}
    >
      {positive ? (
        <ArrowUpRight className="h-3 w-3" aria-hidden />
      ) : (
        <ArrowDownRight className="h-3 w-3" aria-hidden />
      )}
      <span dir="ltr">{positive ? `+${value}%` : `${value}%`}</span>
    </p>
  );
}

export default function OverviewDashboard({
  lang,
  role,
  range,
  rangeChoices,
  kpis,
  monthly,
  statusCounts,
  totalBookings,
  contracts,
  fleetCars,
  recentBookings,
}: Props) {
  const dict = getDict(lang);
  const t = dict.overview;
  const { currency } = usePublicCurrency();
  const router = useRouter();
  const intl = intlLocaleOf[lang];

  const monthLabel = (iso: string) =>
    new Intl.DateTimeFormat(intl, { month: "short" }).format(new Date(iso));

  const chartData = monthly.map((row) => ({
    label: monthLabel(row.start),
    revenue: Math.round(row.revenue * 100) / 100,
    bookings: row.bookings,
  }));
  const hasRevenue = monthly.some((row) => row.revenue > 0);
  const hasBookings = monthly.some((row) => row.bookings > 0);

  const today = new Intl.DateTimeFormat(intl, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const kpiCards: {
    key: string;
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    trend?: number | null;
    href: string;
  }[] = [
    {
      key: "fleet",
      label: t.kpi.vehicles,
      value: String(kpis.fleet.published),
      hint: t.kpi.vehiclesHint
        .replace("{available}", String(kpis.fleet.available))
        .replace("{total}", String(kpis.fleet.published)),
      icon: Car,
      href: `/${lang}/admin/cars`,
    },
    {
      key: "bookings",
      label: t.kpi.bookings,
      value: String(kpis.bookings.total),
      hint: t.kpi.bookingsHint.replace("{pending}", String(kpis.bookings.pending)),
      icon: CalendarDays,
      trend: kpis.bookings.delta,
      href: `/${lang}/admin/bookings`,
    },
    {
      key: "revenue",
      label: t.kpi.revenue,
      value: formatCurrency(kpis.revenue.total, lang, currency),
      hint: t.kpi.revenueHint,
      icon: Wallet,
      trend: kpis.revenue.delta,
      href: `/${lang}/admin/payments`,
    },
    {
      key: "customers",
      label: t.kpi.customers,
      value: String(kpis.customers.total),
      hint: t.kpi.customersHint.replace("{count}", String(kpis.customers.thisMonth)),
      icon: Users,
      href: `/${lang}/admin/customers`,
    },
  ];

  const fleetSegments: { key: FleetStatus; count: number; color: string }[] = [
    { key: "AVAILABLE", count: kpis.fleet.available, color: FLEET_TONE.AVAILABLE.dot },
    { key: "RENTED", count: kpis.fleet.rented, color: FLEET_TONE.RENTED.dot },
    { key: "MAINTENANCE", count: kpis.fleet.maintenance, color: FLEET_TONE.MAINTENANCE.dot },
  ];
  if (kpis.fleet.unavailable > 0) {
    fleetSegments.push({
      key: "UNAVAILABLE",
      count: kpis.fleet.unavailable,
      color: FLEET_TONE.UNAVAILABLE.dot,
    });
  }
  const fleetTotal = fleetSegments.reduce((sum, row) => sum + row.count, 0);

  const statusArcs = statusCounts.map((row, index) => {
    const pct = totalBookings ? (row.count / totalBookings) * 100 : 0;
    const offset = statusCounts
      .slice(0, index)
      .reduce((sum, prev) => sum + (totalBookings ? (prev.count / totalBookings) * 100 : 0), 0);
    return { ...row, pct, offset };
  });

  const quickActions = (
    [
    {
      module: "reservations",
      href: `/${lang}/admin/bookings/new`,
      icon: CalendarDays,
      label: t.quick.newBooking,
    },
    {
      module: "contracts",
      href: `/${lang}/admin/contracts/new`,
      icon: FilePlus2,
      label: t.quick.newContract,
    },
    {
      module: "fleet",
      href: `/${lang}/admin/cars/new`,
      icon: Car,
      label: t.quick.addCar,
    },
    {
      module: "customers",
      href: `/${lang}/admin/customers/new`,
      icon: UserPlus,
      label: t.quick.newCustomer,
    },
    {
      module: "payments",
      href: `/${lang}/admin/payments`,
      icon: CreditCard,
      label: t.quick.recordPayment,
    },
    {
      module: "invoices",
      href: `/${lang}/admin/invoices`,
      icon: ReceiptText,
      label: t.quick.newInvoice,
    },
    {
      module: "calendar",
      href: `/${lang}/admin/calendar`,
      icon: CalendarRange,
      label: t.quick.calendar,
    },
    {
      module: "reports",
      href: `/${lang}/admin/reports`,
      icon: TrendingUp,
      label: t.quick.reports,
    },
    ] as { module: ModuleId; href: string; icon: LucideIcon; label: string }[]
  ).filter((item) => can(role, item.module));

  const trendLabels = { flat: t.kpi.notComparable };

  return (
    <div
      className={cn(
        "flex flex-col gap-[var(--dash-gap)]",
        "[--dash-gap:clamp(10px,0.77vw,14px)]",
        "[--banner-h:clamp(132px,8.42vw,156px)]",
        "[--kpi-h:clamp(88px,6vw,102px)]",
        "[--row-mid-h:clamp(184px,12.24vw,208px)]",
        "[--row-bottom-h:clamp(224px,14.29vw,240px)]",
        "[--chart-h:clamp(116px,8.16vw,140px)]",
        "[--donut:clamp(84px,5.87vw,104px)]",
        "[--fleet-photo:clamp(66px,5.49vw,92px)]"
      )}
    >
      {/* Row 1 — welcome banner */}
      <section className="relative h-[132px] overflow-hidden rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)] dash:h-[var(--banner-h)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/admin/welcome-banner-wide.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[68%_58%] dark:opacity-70"
        />
        <div
          className={cn(
            "pointer-events-none absolute inset-0",
            BANNER_DAY,
            BANNER_DAY_RTL,
            BANNER_NIGHT,
            BANNER_NIGHT_RTL
          )}
        />
        <div className="relative flex h-full max-w-[64%] flex-col justify-center px-5 sm:px-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-admin-gold-ink">
            {today}
          </p>
          <h1 className="mt-0.5 truncate text-[20px] font-bold leading-7 text-admin-ink dash:text-[clamp(20px,1.4vw,24px)]">
            {t.greeting.title}
          </h1>
          <p className="truncate text-[12px] leading-4 text-admin-muted">{t.greeting.subtitle}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {can(role, "reservations") ? (
              <Link
                href={`/${lang}/admin/bookings/new`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] px-3 text-[11px] font-bold text-[#17191c] shadow-[0_8px_20px_-12px_rgba(212,161,31,0.9)] transition-transform hover:-translate-y-0.5"
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                {t.greeting.cta}
              </Link>
            ) : null}
            <Link
              href={`/${lang}/admin/bookings`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-admin-ink/20 px-3 text-[11px] font-semibold text-admin-ink transition-colors hover:bg-admin-bg dark:border-white/25 dark:text-white dark:hover:bg-white/10"
            >
              {t.greeting.viewBookings}
              <ArrowRight className="h-3 w-3 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Row 2 — KPI cards */}
      <div className="grid grid-cols-1 gap-[var(--dash-gap)] sm:grid-cols-2 dash:grid-cols-4">
        {kpiCards.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-admin-line bg-admin-surface p-3.5 shadow-[var(--admin-shadow-card)] transition-colors hover:border-admin-gold/45 dash:h-[var(--kpi-h)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-admin-muted">{card.label}</p>
                <p className="mt-1 truncate text-[clamp(18px,1.28vw,22px)] font-bold leading-6 tracking-tight text-admin-ink">
                  {card.value}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-admin-gold-soft text-admin-gold-ink ring-1 ring-admin-gold/20">
                <card.icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <div className="flex min-h-[14px] items-center gap-2">
              {card.trend !== undefined ? (
                <Trend value={card.trend} labels={trendLabels} />
              ) : null}
              <p className="truncate text-[10px] text-admin-muted-2">{card.hint}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Row 3 — revenue evolution, reservation status, fleet status */}
      <div className="grid grid-cols-1 gap-[var(--dash-gap)] dash:grid-cols-[minmax(0,45fr)_minmax(0,31fr)_minmax(0,24fr)]">
        <Card className="flex flex-col dash:min-h-[var(--row-mid-h)]">
          <div className="flex items-center justify-between gap-2 border-b border-admin-line px-3 py-1.5">
            <div className="min-w-0">
              <h2 className="truncate text-[13px] font-semibold leading-4 text-admin-ink">
                {t.charts.revenue}
              </h2>
              <p className="truncate text-[9.5px] leading-3 text-admin-muted-2">
                {t.charts.revenueHint}
              </p>
            </div>
            <label className="shrink-0">
              <span className="sr-only">{t.charts.revenue}</span>
              <select
                value={String(range)}
                onChange={(event) => {
                  const next = event.target.value;
                  router.push(
                    next === String(range)
                      ? `/${lang}/admin`
                      : `/${lang}/admin?range=${next}`
                  );
                }}
                className="h-7 rounded-md border border-admin-border-strong bg-admin-surface-2 px-2 text-[10.5px] font-medium text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark"
              >
                {rangeChoices.map((choice) => (
                  <option key={choice} value={choice}>
                    {t.charts.months.replace("{count}", String(choice))}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!hasRevenue && !hasBookings ? (
            <p className="flex flex-1 items-center justify-center px-4 text-center text-[11px] text-admin-muted-2">
              {t.charts.noRevenue}
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 px-3 pt-1 text-[9.5px] text-admin-muted-2">
                <p className="min-w-0 truncate">{!hasRevenue ? t.charts.noRevenueYet : "\u00A0"}</p>
                <div className="flex shrink-0 items-center gap-2.5 text-[9.5px] text-admin-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-sm bg-admin-gold" aria-hidden />
                    {t.charts.revenueBar} ({currency})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-0.5 w-2.5 rounded bg-admin-ink" aria-hidden />
                    {t.charts.bookingsLine}
                  </span>
                </div>
              </div>
              <div className="h-[var(--chart-h)] w-full px-1 pb-1 pt-0.5" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 4, right: 6, left: 0, bottom: 0 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--admin-line)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: "var(--admin-muted-2)" }}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={4}
                    />
                    <YAxis
                      yAxisId="revenue"
                      tick={{ fontSize: 10, fill: "var(--admin-muted-2)" }}
                      tickLine={false}
                      axisLine={false}
                      width={40}
                      tickFormatter={(value) => compact(convertFromMad(Number(value), currency))}
                    />
                    <YAxis
                      yAxisId="bookings"
                      orientation="right"
                      tick={{ fontSize: 10, fill: "var(--admin-muted-2)" }}
                      tickLine={false}
                      axisLine={false}
                      width={24}
                      allowDecimals={false}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--admin-gold-soft)" }}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid var(--admin-line)",
                        backgroundColor: "var(--admin-surface)",
                        color: "var(--admin-ink)",
                        fontSize: 11,
                        boxShadow: "0 10px 24px -18px rgba(0,0,0,0.45)",
                      }}
                      labelStyle={{ color: "var(--admin-muted)", fontSize: 10 }}
                      formatter={(value, name) =>
                        name === t.charts.bookingsLine
                          ? [String(value), name]
                          : [formatCurrency(Number(value), lang, currency), name]
                      }
                    />
                    <Bar
                      yAxisId="revenue"
                      dataKey="revenue"
                      name={`${t.charts.revenueBar} (${currency})`}
                      fill="var(--admin-gold)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={36}
                    />
                    <Line
                      yAxisId="bookings"
                      type="monotone"
                      dataKey="bookings"
                      name={t.charts.bookingsLine}
                      stroke="var(--admin-ink)"
                      strokeWidth={2}
                      dot={{ r: 2, fill: "var(--admin-ink)", strokeWidth: 0 }}
                      activeDot={{ r: 3.5 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </Card>

        <Card className="flex flex-col dash:min-h-[var(--row-mid-h)]">
          <CardHeader icon={CheckCircle2} title={t.charts.status} hint={t.charts.statusHint} />
          {totalBookings === 0 ? (
            <p className="flex flex-1 items-center justify-center px-3 text-[11px] text-admin-muted-2">
              {dict.dashboard.charts.noData}
            </p>
          ) : (
            <div className="flex flex-1 items-center gap-3 px-3 py-2">
              <svg
                viewBox="0 0 42 42"
                className="h-[var(--donut)] w-[var(--donut)] shrink-0"
                role="img"
                aria-label={t.charts.status}
              >
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="var(--admin-line)"
                  strokeWidth="5.2"
                />
                {statusArcs.map((arc) => (
                  <circle
                    key={arc.status}
                    cx="21"
                    cy="21"
                    r="15.91549430918954"
                    fill="transparent"
                    stroke={STATUS_COLORS[arc.status] ?? "var(--admin-muted-2)"}
                    strokeWidth="5.2"
                    strokeDasharray={`${arc.pct} ${100 - arc.pct}`}
                    strokeDashoffset={`${arc.offset}`}
                    strokeLinecap="butt"
                  />
                ))}
                <text
                  x="21"
                  y="20.5"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  style={{ fill: "var(--admin-ink)" }}
                  className="text-[8px] font-bold"
                >
                  {totalBookings}
                </text>
                <text
                  x="21"
                  y="26"
                  textAnchor="middle"
                  style={{ fill: "var(--admin-muted-2)" }}
                  className="text-[3.4px]"
                >
                  {dict.dashboard.kpi.bookings}
                </text>
              </svg>
              <ul className="min-w-0 flex-1 space-y-1.5">
                {statusArcs.map((arc) => (
                  <li
                    key={arc.status}
                    className="flex items-center justify-between gap-2 text-[10.5px]"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[arc.status] ?? "var(--admin-muted-2)" }}
                        aria-hidden
                      />
                      <span className="truncate text-admin-muted">
                        {tEnum(dict, "bookingStatus", arc.status)}
                      </span>
                    </span>
                    <span dir="ltr" className="shrink-0 font-semibold tabular-nums text-admin-ink">
                      {arc.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card className="flex flex-col dash:min-h-[var(--row-mid-h)]">
          <CardHeader icon={Car} title={t.charts.fleet} hint={t.charts.fleetHint} />
          <div className="flex flex-1 flex-col justify-between px-3 py-2.5">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-admin-surface-2">
              {fleetSegments.map((segment) =>
                segment.count > 0 ? (
                  <span
                    key={segment.key}
                    className="h-full first:rounded-s-full last:rounded-e-full"
                    style={{
                      width: `${fleetTotal ? (segment.count / fleetTotal) * 100 : 0}%`,
                      backgroundColor: segment.color,
                    }}
                    title={`${t.charts[segment.key.toLowerCase() as "available" | "rented" | "maintenance" | "unavailable"]}: ${segment.count}`}
                  />
                ) : null
              )}
            </div>
            <ul className="space-y-1">
              {fleetSegments.map((segment) => (
                <li key={segment.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[10.5px] text-admin-muted">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: segment.color }}
                      aria-hidden
                    />
                    {t.charts[
                      segment.key.toLowerCase() as "available" | "rented" | "maintenance" | "unavailable"
                    ]}
                  </span>
                  <span className="text-[11.5px] font-bold tabular-nums text-admin-ink">
                    {segment.count}
                  </span>
                </li>
              ))}
            </ul>
            <p className="border-t border-admin-line pt-1.5 text-[9.5px] text-admin-muted-2">
              {t.charts.totalCars.replace("{count}", String(kpis.fleet.published))}
            </p>
          </div>
        </Card>
      </div>

      {/* Row 4 — fleet preview, rental contracts */}
      <div className="grid grid-cols-1 gap-[var(--dash-gap)] dash:grid-cols-[minmax(0,64fr)_minmax(0,36fr)]">
        <Card className="flex flex-col overflow-hidden dash:min-h-[var(--row-mid-h)]">
          <CardHeader
            icon={Car}
            title={t.fleet.title}
            hint={t.fleet.subtitle}
            action={
              <Link
                href={`/${lang}/admin/cars`}
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-admin-gold-ink hover:underline"
              >
                {t.fleet.viewAll}
                <ArrowRight className="h-3 w-3 rtl:-scale-x-100" aria-hidden />
              </Link>
            }
          />
          {fleetCars.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-[11px] text-admin-muted-2">
              {t.fleet.empty}
            </p>
          ) : (
            <div className="grid flex-1 grid-cols-2 gap-2 p-2.5 sm:grid-cols-3 md:grid-cols-5">
              {fleetCars.map((car) => {
                const tone = FLEET_TONE[car.status];
                return (
                  <Link
                    key={car.id}
                    href={`/${lang}/admin/cars/${car.id}`}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-admin-line bg-admin-surface-2 transition-colors hover:border-admin-gold/45"
                  >
                    <div className="relative h-[var(--fleet-photo)] w-full overflow-hidden bg-admin-line/40">
                      {car.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={car.image}
                          alt={car.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-admin-muted-2">
                          <Car className="h-6 w-6" aria-hidden />
                        </span>
                      )}
                      <span className="absolute start-1 top-1 inline-flex items-center gap-1 rounded-full bg-white/92 px-1.5 py-0.5 text-[8.5px] font-bold shadow-sm ring-1 ring-black/5 dark:bg-black/70">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: tone.dot }}
                          aria-hidden
                        />
                        <span className={tone.chip}>
                          {t.charts[
                            car.status.toLowerCase() as "available" | "rented" | "maintenance" | "unavailable"
                          ]}
                        </span>
                      </span>
                    </div>
                    <div className="px-2 py-1">
                      <p className="truncate text-[11px] font-semibold leading-4 text-admin-ink">
                        {car.name}
                      </p>
                      <p
                        dir="ltr"
                        className="truncate text-[9.5px] leading-3 text-admin-muted-2"
                        title={car.plate ?? t.fleet.noPlate}
                      >
                        {car.plate ?? t.fleet.noPlate}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="flex flex-col dash:min-h-[var(--row-mid-h)]">
          <CardHeader
            icon={FileText}
            title={t.contracts.title}
            hint={t.contracts.subtitle}
            action={
              <Link
                href={`/${lang}/admin/contracts`}
                aria-label={t.contracts.viewAll}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
              >
                <ArrowRight className="h-3 w-3 rtl:-scale-x-100" aria-hidden />
              </Link>
            }
          />
          <div className="grid flex-1 grid-cols-4 gap-2 px-3 py-2">
            {(
              [
                { key: "active", value: contracts.active, tone: "text-admin-success-ink" },
                { key: "draft", value: contracts.draft, tone: "text-admin-warning-ink" },
                { key: "completed", value: contracts.completed, tone: "text-admin-ink" },
                { key: "archived", value: contracts.archived, tone: "text-admin-muted" },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="flex flex-col justify-center rounded-lg border border-admin-line bg-admin-surface-2 px-2 py-1.5"
              >
                <p className={cn("text-[16px] font-bold leading-5 tabular-nums", item.tone)}>
                  {item.value}
                </p>
                <p className="truncate text-[9.5px] leading-3 text-admin-muted-2">
                  {t.contracts[item.key]}
                </p>
              </div>
            ))}
          </div>
          <div className="mx-3 mb-2.5 flex items-start gap-1.5 rounded-md bg-admin-gold-soft px-2 py-1.5 text-[9.5px] leading-3 text-admin-ink">
            <Clock className="mt-0.5 h-3 w-3 shrink-0 text-admin-gold-ink" aria-hidden />
            {contracts.expiring > 0
              ? t.contracts.expiring.replace("{count}", String(contracts.expiring))
              : t.contracts.none}
          </div>
        </Card>
      </div>

      {/* Row 5 — recent reservations, quick actions */}
      <div className="grid grid-cols-1 gap-[var(--dash-gap)] dash:grid-cols-[minmax(0,64fr)_minmax(0,36fr)]">
        <Card className="flex min-w-0 flex-col overflow-hidden dash:min-h-[var(--row-bottom-h)]">
          <CardHeader
            icon={CalendarDays}
            title={t.recent.title}
            hint={t.recent.subtitle}
            action={
              <Link
                href={`/${lang}/admin/bookings`}
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-admin-gold-ink hover:underline"
              >
                {t.recent.viewAll}
                <ArrowRight className="h-3 w-3 rtl:-scale-x-100" aria-hidden />
              </Link>
            }
          />

          <div className="flex-1 overflow-x-auto">
            <table className="w-full min-w-[580px]">
              <thead>
                <tr className="border-b border-admin-line bg-admin-surface-2/60">
                  {[t.recent.customer, t.recent.vehicle, t.recent.dates, t.recent.status, t.recent.amount].map(
                    (label) => (
                      <th
                        key={label}
                        scope="col"
                        className="px-3 py-1 text-start text-[9px] font-semibold uppercase tracking-wide text-admin-muted-2"
                      >
                        {label}
                      </th>
                    )
                  )}
                  <th scope="col" className="px-3 py-1" aria-label={t.recent.view} />
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-line/70">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-[11px] text-admin-muted-2">
                      {t.recent.empty}
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => (
                    <tr key={booking.id} className="transition-colors hover:bg-admin-surface-2/70">
                      <td className="px-3 py-[3px]">
                        <span className="block max-w-[170px] truncate text-[11px] font-semibold leading-[14px] text-admin-ink">
                          {booking.customer}
                        </span>
                        <span
                          dir="ltr"
                          className="block text-[9.5px] leading-[11px] text-admin-muted-2"
                        >
                          {booking.ref}
                        </span>
                      </td>
                      <td className="max-w-[130px] truncate px-3 py-[3px] text-[10.5px] text-admin-muted">
                        {booking.car}
                      </td>
                      <td className="whitespace-nowrap px-3 py-[3px] text-[10px] text-admin-muted">
                        {formatDate(booking.pickupAt, lang)} → {formatDate(booking.returnAt, lang)}
                      </td>
                      <td className="px-3 py-[3px]">
                        <span
                          className={cn(
                            "inline-flex whitespace-nowrap rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold",
                            STATUS_BADGES[booking.status] ?? STATUS_BADGES.PENDING
                          )}
                        >
                          {tEnum(dict, "bookingStatus", booking.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-[3px] text-end text-[10.5px] font-semibold text-admin-ink">
                        {formatCurrency(booking.amount, lang, currency)}
                      </td>
                      <td className="px-2 py-[3px] text-end">
                        <Link
                          href={`/${lang}/admin/bookings/${booking.id}`}
                          aria-label={t.recent.view}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
                        >
                          <ArrowRight className="h-3 w-3 rtl:-scale-x-100" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="flex flex-col overflow-hidden dash:min-h-[var(--row-bottom-h)]">
          <CardHeader icon={TrendingUp} title={t.quick.title} hint={t.quick.subtitle} />
          <div className="grid flex-1 grid-cols-2 gap-2 p-2.5 sm:grid-cols-4">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="group flex flex-col items-center justify-center gap-1 rounded-lg border border-admin-line bg-admin-surface-2 px-1 py-1.5 text-center transition-colors hover:border-admin-gold/45 hover:bg-admin-gold-soft"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-admin-surface text-admin-gold-ink ring-1 ring-admin-gold/20 transition-transform group-hover:scale-105">
                  <action.icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="text-[10px] font-medium leading-3 text-admin-ink">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
