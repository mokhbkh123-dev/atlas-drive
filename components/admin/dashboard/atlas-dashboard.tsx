"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  Car,
  Check,
  Clock,
  Eye,
  FileText,
  Pencil,
  PieChart,
  Trash2,
  UserPlus,
  Wallet,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@prisma/client";

import { ConfirmDialog, cn, useToast } from "@/components/admin/ui";
import { can, type ModuleId } from "@/lib/access";
import { getDict, intlLocaleOf, tEnum, type Locale } from "@/i18n";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";

type Booking = {
  id: string;
  publicRef: string;
  customerName: string;
  carName: string;
  pickupAt: Date;
  returnAt: Date;
  pickupLocation: string;
  status: string;
  totalPrice: number;
};

type Stats = {
  publishedCars: number;
  totalCars: number;
  pendingRequests: number;
  confirmedBookings: number;
  ongoingRentals: number;
  collected: number;
  estimated: number;
};

/** Badge colour per status; the wording always comes from the dictionary. */
const statusTone: Record<string, { dot: string; badge: string }> = {
  PENDING: { dot: "var(--admin-warning)", badge: "bg-admin-warning/12 text-admin-warning-ink" },
  CONFIRMED: { dot: "var(--admin-success)", badge: "bg-admin-success/12 text-admin-success-ink" },
  READY_FOR_PICKUP: { dot: "var(--admin-info)", badge: "bg-admin-info/12 text-admin-info-ink" },
  IN_PROGRESS: { dot: "var(--admin-gold)", badge: "bg-admin-gold/12 text-admin-gold-ink" },
  COMPLETED: { dot: "var(--admin-neutral)", badge: "bg-admin-neutral/12 text-admin-neutral" },
  REJECTED: { dot: "var(--admin-muted)", badge: "bg-admin-muted/12 text-admin-muted" },
  CANCELLED: { dot: "var(--admin-danger)", badge: "bg-admin-danger/12 text-admin-danger-ink" },
};

const tone = (status: string) => statusTone[status] ?? statusTone.PENDING;

/** Statuses the PATCH endpoint still accepts a cancellation for. */
const CANCELLABLE = new Set(["PENDING", "CONFIRMED"]);

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]!.toUpperCase())
      .join("") || "?"
  );
}

/** The revenue card's decoration: ascending bars with a rising trend. */
function RevenueGlyph() {
  return (
    <svg viewBox="0 0 44 36" className="h-12 w-14" aria-hidden>
      <g fill="var(--admin-gold)">
        <rect x="2" y="24" width="7" height="10" rx="1.5" opacity="0.45" />
        <rect x="12" y="18" width="7" height="16" rx="1.5" opacity="0.65" />
        <rect x="22" y="12" width="7" height="22" rx="1.5" opacity="0.85" />
        <rect x="32" y="5" width="7" height="29" rx="1.5" />
      </g>
      <path
        d="M4 17 L15 10 L24 14 L38 2"
        fill="none"
        stroke="var(--admin-gold-light)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M31 2 h8 v8" fill="none" stroke="var(--admin-gold-light)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function AtlasDashboard({
  lang,
  role,
  range,
  rangeChoices,
  stats,
  trends,
  cover,
  monthly,
  statusCounts,
  totalBookings,
  recentBookings,
  upcomingBookings,
}: {
  lang: Locale;
  role: UserRole;
  range: number;
  rangeChoices: number[];
  stats: Stats;
  trends: { cars: number | null; bookings: number | null };
  cover: { url: string; alt: string } | null;
  monthly: { month: string; count: number }[];
  statusCounts: { status: string; count: number }[];
  totalBookings: number;
  recentBookings: Booking[];
  upcomingBookings: Booking[];
}) {
  const dict = getDict(lang);
  const t = dict.admin.dashboard;
  const table = dict.admin.bookings.table;
  const actions = dict.admin.actions;
  const quick = dict.adminLayout.quickActions;
  const nav = dict.adminLayout.nav;
  const router = useRouter();
  const toast = useToast();

  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const intl = intlLocaleOf[lang];
  const canManageBookings = can(role, "reservations");

  const monthLabel = (key: string) => {
    const [year, month] = key.split("-").map(Number);
    return new Intl.DateTimeFormat(intl, { month: "short" }).format(
      new Date(Date.UTC(year!, month! - 1, 1))
    );
  };

  const peak = Math.max(...monthly.map((bucket) => bucket.count), 0);
  const ticks = Array.from({ length: peak + 1 }, (_, index) => peak - index);

  const arcs = statusCounts.map((row, index) => {
    const pct = totalBookings ? (row.count / totalBookings) * 100 : 0;
    const offset = statusCounts
      .slice(0, index)
      .reduce(
        (total, item) =>
          total - (totalBookings ? (item.count / totalBookings) * 100 : 0),
        25
      );
    return { ...row, pct, offset };
  });

  const quickActions = (
    [
      { module: "reservations", href: `/${lang}/admin/bookings/new`, icon: CalendarPlus, label: quick.newReservation },
      { module: "fleet", href: `/${lang}/admin/cars/new`, icon: Car, label: quick.addVehicle },
      { module: "invoices", href: `/${lang}/admin/invoices`, icon: FileText, label: quick.generateInvoice },
      { module: "calendar", href: `/${lang}/admin/calendar`, icon: CalendarRange, label: nav.calendar },
      { module: "customers", href: `/${lang}/admin/customers/new`, icon: UserPlus, label: quick.registerCustomer },
      { module: "reports", href: `/${lang}/admin/reports`, icon: BarChart3, label: nav.reports },
    ] as { module: ModuleId; href: string; icon: LucideIcon; label: string }[]
  ).filter((item) => can(role, item.module));

  /** One upcoming pickup; a plain block when the role cannot open bookings. */
  const upcomingRow = (booking: Booking) => {
    const content = (
      <>
        <span className="flex items-center justify-between gap-2">
          <span dir="ltr" className="text-[11px] font-semibold tabular-nums text-panel-gold">
            {formatDateTime(booking.pickupAt, lang)}
          </span>
          <span dir="ltr" className="truncate text-[11px] text-panel-muted-2">
            {booking.publicRef}
          </span>
        </span>
        <span className="truncate text-xs font-medium text-panel-ink">
          {booking.customerName}
        </span>
        <span className="truncate text-[11px] text-panel-muted">
          {booking.carName} · {booking.pickupLocation}
        </span>
      </>
    );
    const className =
      "flex flex-col gap-0.5 rounded-xl border border-panel-line bg-panel-surface-2 px-3 py-2.5";
    return canManageBookings ? (
      <Link
        href={`/${lang}/admin/bookings/${booking.id}`}
        className={`${className} transition-colors hover:border-panel-gold/45 hover:bg-panel-gold-soft`}
      >
        {content}
      </Link>
    ) : (
      <div className={className}>{content}</div>
    );
  };

  async function confirmCancel() {
    if (!cancelling) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/bookings/${cancelling.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (res.ok) {
        toast.success(t.cancelled);
        setCancelling(null);
        router.refresh();
      } else {
        toast.error(t.cancelFailed);
      }
    } catch {
      toast.error(t.cancelFailed);
    } finally {
      setBusy(false);
    }
  }

  const cards = [
    {
      key: "cars",
      label: t.publishedCars,
      value: String(stats.publishedCars),
      icon: Car,
      delta: trends.cars,
      fallback: t.fleetOf.replace("{count}", String(stats.totalCars)),
      glyph: cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover.url}
          alt={cover.alt}
          className="h-16 w-20 rounded-xl object-cover ring-1 ring-panel-gold/25"
          loading="lazy"
        />
      ) : (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-panel-gold-soft ring-1 ring-panel-gold/25">
          <Car className="h-7 w-7 text-panel-gold" aria-hidden />
        </span>
      ),
    },
    {
      key: "pending",
      label: t.pendingRequests,
      value: String(stats.pendingRequests),
      icon: CalendarDays,
      delta: null,
      fallback: null,
      link: { href: `/${lang}/admin/bookings?status=PENDING`, label: t.viewRequests },
      glyph: (
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-panel-gold-soft shadow-[0_0_22px_rgba(224,166,45,0.25)] ring-1 ring-panel-gold/30">
          <Clock className="h-8 w-8 text-panel-gold" aria-hidden />
        </span>
      ),
    },
    {
      key: "confirmed",
      label: t.confirmedBookings,
      value: String(stats.confirmedBookings),
      icon: Check,
      delta: trends.bookings,
      fallback: `${t.ongoingRentals}: ${stats.ongoingRentals}`,
      glyph: (
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-admin-success/12 ring-1 ring-panel-success/35">
          <Check className="h-7 w-7 text-panel-success" aria-hidden />
        </span>
      ),
    },
    {
      key: "collected",
      label: t.collected,
      value: formatCurrency(stats.collected, lang),
      icon: Wallet,
      delta: null,
      fallback: null,
      note: `${t.estimated} : ${formatCurrency(stats.estimated, lang)}`,
      glyph: <RevenueGlyph />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.key}
            className="relative overflow-hidden rounded-2xl border border-panel-line bg-panel-surface p-5"
          >
            <div className="pointer-events-none absolute -end-10 -top-14 h-32 w-32 rounded-full bg-panel-gold/6 blur-2xl" />
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel-gold-soft ring-1 ring-panel-gold/25">
                    <card.icon className="h-5 w-5 text-panel-gold" aria-hidden />
                  </span>
                  <p className="text-sm leading-5 text-panel-muted">{card.label}</p>
                </div>
                <p className="mt-3 text-[26px] font-bold leading-none text-panel-ink">
                  {card.value}
                </p>
                <div className="mt-2.5 min-h-5 space-y-1">
                  {card.link ? (
                    <Link
                      href={card.link.href}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-panel-gold transition-colors hover:text-panel-gold-light"
                    >
                      {card.link.label}
                      <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
                    </Link>
                  ) : null}
                  {card.note ? (
                    <p className="text-xs text-panel-muted-2">{card.note}</p>
                  ) : null}
                  {card.delta !== null ? (
                    <p
                      className={cn(
                        "inline-flex flex-wrap items-center gap-1 text-xs font-medium",
                        card.delta >= 0 ? "text-panel-success" : "text-panel-danger"
                      )}
                    >
                      {card.delta >= 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
                      )}
                      <span dir="ltr">{card.delta >= 0 ? `+${card.delta}%` : `${card.delta}%`}</span>
                      {t.thisMonth}
                    </p>
                  ) : null}
                  {card.fallback ? (
                    <p className="text-xs text-panel-muted-2">{card.fallback}</p>
                  ) : null}
                </div>
              </div>
              <div className="shrink-0">{card.glyph}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <section className="rounded-2xl border border-panel-line bg-panel-surface p-5 xl:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2.5 text-sm font-semibold text-panel-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-panel-gold-soft ring-1 ring-panel-gold/25">
                <BarChart3 className="h-4 w-4 text-panel-gold" aria-hidden />
              </span>
              {t.monthlyTitle}
            </h3>
            <label className="flex items-center gap-2">
              <span className="sr-only">{t.monthlyTitle}</span>
              <select
                value={String(range)}
                onChange={(event) => {
                  const next = event.target.value;
                  router.push(next === String(range) ? `/${lang}/admin` : `/${lang}/admin?range=${next}`);
                }}
                className="rounded-lg border border-panel-line bg-panel-surface-2 px-3 py-1.5 text-xs text-panel-ink outline-none transition-colors focus:border-panel-gold/60"
              >
                {rangeChoices.map((choice) => (
                  <option key={choice} value={String(choice)} className="bg-panel-surface-2">
                    {t.lastMonths.replace("{count}", String(choice))}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {peak === 0 ? (
            <p className="py-16 text-center text-xs text-panel-muted-2">{t.monthlyEmpty}</p>
          ) : (
            <div className="mt-6 flex gap-3">
              <div className="flex flex-col justify-between pb-6 text-end text-[11px] tabular-nums text-panel-muted-2">
                {ticks.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex h-44 items-end gap-2 border-b border-panel-line">
                  {monthly.map((bucket) => (
                    <div
                      key={bucket.month}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="text-xs font-semibold tabular-nums text-panel-ink">
                        {bucket.count}
                      </span>
                      <div
                        className="w-full rounded-t-md bg-gradient-to-b from-panel-gold-light to-panel-gold shadow-[0_0_18px_rgba(224,166,45,0.22)]"
                        style={{ height: `${Math.max((bucket.count / peak) * 100, 1.5)}%` }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  {monthly.map((bucket) => (
                    <span
                      key={bucket.month}
                      className="flex-1 truncate text-center text-[11px] text-panel-muted-2"
                    >
                      {monthLabel(bucket.month)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-panel-line bg-panel-surface p-5 xl:col-span-2">
          <h3 className="flex items-center gap-2.5 text-sm font-semibold text-panel-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-panel-gold-soft ring-1 ring-panel-gold/25">
              <PieChart className="h-4 w-4 text-panel-gold" aria-hidden />
            </span>
            {t.statusTitle}
          </h3>

          {totalBookings === 0 ? (
            <p className="py-16 text-center text-xs text-panel-muted-2">{t.noData}</p>
          ) : (
            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0" role="img" aria-label={t.statusTitle}>
                <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="var(--admin-line)" strokeWidth="6" />
                {arcs.map((arc) => (
                  <circle
                    key={arc.status}
                    cx="21"
                    cy="21"
                    r="15.91549430918954"
                    fill="transparent"
                    stroke={tone(arc.status).dot}
                    strokeWidth="6"
                    strokeDasharray={`${arc.pct} ${100 - arc.pct}`}
                    strokeDashoffset={`${arc.offset}`}
                  />
                ))}
                <text x="21" y="21" textAnchor="middle" dominantBaseline="middle" className="fill-panel-ink text-[9px] font-bold">
                  {totalBookings}
                </text>
                <text x="21" y="27" textAnchor="middle" className="fill-panel-muted-2 text-[4px]">
                  {t.statusTotal}
                </text>
              </svg>
              <ul className="w-full flex-1 space-y-2.5">
                {arcs.map((arc) => (
                  <li key={arc.status} className="flex items-center justify-between gap-3 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: tone(arc.status).dot }}
                        aria-hidden
                      />
                      <span className="truncate text-panel-muted">
                        {tEnum(dict, "bookingStatus", arc.status)}
                      </span>
                    </span>
                    <span dir="ltr" className="shrink-0 tabular-nums text-panel-ink">
                      {arc.count} ({Math.round(arc.pct)}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Recent bookings + quick actions */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-panel-line bg-panel-surface xl:col-span-2">
          <div className="flex items-center justify-between gap-3 border-b border-panel-line px-5 py-4">
            <h3 className="flex items-center gap-2.5 text-sm font-semibold text-panel-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-panel-gold-soft ring-1 ring-panel-gold/25">
                <CalendarDays className="h-4 w-4 text-panel-gold" aria-hidden />
              </span>
              {t.recentTitle}
            </h3>
            {canManageBookings ? (
              <Link
                href={`/${lang}/admin/bookings`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-panel-gold transition-colors hover:text-panel-gold-light"
              >
                {t.seeAll}
                <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </Link>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-panel-line">
                  {[table.reference, table.customer, table.vehicle, table.dates, table.status].map(
                    (label) => (
                      <th
                        key={label}
                        scope="col"
                        className="px-4 py-2.5 text-start text-[11px] font-medium uppercase tracking-wider text-panel-muted-2"
                      >
                        {label}
                      </th>
                    )
                  )}
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-end text-[11px] font-medium uppercase tracking-wider text-panel-muted-2"
                  >
                    {table.amount}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-end text-[11px] font-medium uppercase tracking-wider text-panel-muted-2"
                  >
                    {actions.title}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-panel-line/60">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-panel-muted-2">
                      {t.recentEmpty}
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => {
                    const detailHref = `/${lang}/admin/bookings/${booking.id}`;
                    return (
                      <tr key={booking.id} className="transition-colors hover:bg-panel-gold-soft/50">
                        <td className="px-4 py-3">
                          {canManageBookings ? (
                            <Link
                              href={detailHref}
                              dir="ltr"
                              className="text-xs font-medium text-panel-ink transition-colors hover:text-panel-gold"
                            >
                              {booking.publicRef}
                            </Link>
                          ) : (
                            <span dir="ltr" className="text-xs font-medium text-panel-ink">
                              {booking.publicRef}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-panel-gold-soft text-[10px] font-bold text-panel-gold ring-1 ring-panel-gold/25">
                              {initials(booking.customerName)}
                            </span>
                            <span className="truncate text-xs text-panel-ink">
                              {booking.customerName}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-panel-muted">{booking.carName}</td>
                        <td className="px-4 py-3">
                          <span dir="ltr" className="flex items-center gap-1.5 text-xs text-panel-muted">
                            <Calendar className="h-3.5 w-3.5 shrink-0 text-panel-muted-2" aria-hidden />
                            <span className="whitespace-nowrap">
                              {formatDate(booking.pickupAt, lang)} - {formatDate(booking.returnAt, lang)}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
                              tone(booking.status).badge
                            )}
                          >
                            {tEnum(dict, "bookingStatus", booking.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-end text-xs font-medium text-panel-ink">
                          {formatCurrency(booking.totalPrice, lang)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {canManageBookings ? (
                              <>
                                <Link
                                  href={detailHref}
                                  aria-label={t.view}
                                  title={t.view}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-panel-line bg-panel-surface-2 text-panel-muted transition-colors hover:border-panel-gold/45 hover:text-panel-gold"
                                >
                                  <Eye className="h-4 w-4" aria-hidden />
                                </Link>
                                {/* Editing happens on the detail page (status workflow). */}
                                <Link
                                  href={detailHref}
                                  aria-label={t.edit}
                                  title={t.edit}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-panel-gold/30 bg-panel-gold/10 text-panel-gold transition-colors hover:bg-panel-gold/20"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden />
                                </Link>
                              </>
                            ) : null}
                            {canManageBookings && CANCELLABLE.has(booking.status) ? (
                              <button
                                type="button"
                                onClick={() => setCancelling(booking)}
                                aria-label={actions.cancel}
                                title={actions.cancel}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-panel-danger/30 bg-panel-danger/10 text-panel-danger transition-colors hover:bg-panel-danger/20"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden />
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-panel-line bg-panel-surface p-5">
            <h3 className="flex items-center gap-2.5 text-sm font-semibold text-panel-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-panel-gold-soft ring-1 ring-panel-gold/25">
                <Zap className="h-4 w-4 text-panel-gold" aria-hidden />
              </span>
              {t.quickActions}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 2xl:grid-cols-3">
              {quickActions.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col items-center gap-3 rounded-xl border border-panel-line bg-panel-surface-2 px-3 py-5 text-center transition-colors hover:border-panel-gold/45 hover:bg-panel-gold-soft"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-panel-gold-soft ring-1 ring-panel-gold/25 transition-transform group-hover:scale-105">
                    <item.icon className="h-6 w-6 text-panel-gold" aria-hidden />
                  </span>
                  <span className="text-xs font-medium leading-4 text-panel-ink">{item.label}</span>
                </Link>
              ))}
              {quickActions.length === 0 ? (
                <p className="col-span-full py-6 text-center text-xs text-panel-muted-2">
                  {t.noData}
                </p>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-panel-line bg-panel-surface p-5">
            <h3 className="flex items-center gap-2.5 text-sm font-semibold text-panel-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-panel-gold-soft ring-1 ring-panel-gold/25">
                <Clock className="h-4 w-4 text-panel-gold" aria-hidden />
              </span>
              {t.upcomingTitle}
            </h3>
            {upcomingBookings.length === 0 ? (
              <p className="mt-4 text-xs text-panel-muted-2">{t.upcomingEmpty}</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {upcomingBookings.map((booking) => (
                  <li key={booking.id}>{upcomingRow(booking)}</li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        onConfirm={confirmCancel}
        loading={busy}
        title={t.cancelTitle}
        description={
          cancelling
            ? `${t.cancelQuestion.replace("{ref}", cancelling.publicRef)} ${t.cancelNote}`
            : undefined
        }
        confirmLabel={actions.cancel}
        cancelLabel={t.cancelKeep}
      />
    </div>
  );
}
