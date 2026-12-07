import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import OverviewDashboard from "@/components/admin/dashboard/overview-dashboard";

export const dynamic = "force-dynamic";

const RANGE_CHOICES = [6, 12] as const;
const DEFAULT_RANGE = 6;

const ACTIVE_STATUSES = ["CONFIRMED", "READY_FOR_PICKUP", "IN_PROGRESS"] as const;

function monthBuckets(now: Date, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const start = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - index), 1)
    );
    const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
    return {
      key: `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`,
      start,
      end,
    };
  });
}

/** Percentage change; null when the baseline would make the number misleading. */
function delta(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export default async function AdminDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const user = await requireModule(lang, "dashboard");

  const rawRange = (await searchParams).range;
  const range = RANGE_CHOICES.includes(Number(rawRange) as (typeof RANGE_CHOICES)[number])
    ? Number(rawRange)
    : DEFAULT_RANGE;

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const nextMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)
  );
  const prevMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)
  );
  const buckets = monthBuckets(now, range);
  const chartStart = buckets[0]!.start;
  const weekAhead = new Date(now.getTime() + 7 * 86_400_000);

  const [
    totalRevenue,
    rangePayments,
    bookingsTotal,
    createdDates,
    pendingBookings,
    customersTotal,
    customersThisMonth,
    publishedCars,
    rentedBookings,
    maintenanceRows,
    statusCountsRaw,
    contractCountsRaw,
    expiringContracts,
    recentBookings,
  ] = await Promise.all([
    prisma.payment.aggregate({ where: { status: "PAID" }, _sum: { amount: true } }),
    prisma.payment.findMany({
      where: { status: "PAID", paidAt: { gte: chartStart, lt: nextMonthStart } },
      select: { amount: true, paidAt: true },
    }),
    prisma.booking.count(),
    prisma.booking.findMany({
      where: { createdAt: { gte: prevMonthStart, lt: nextMonthStart } },
      select: { createdAt: true },
    }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.customer.count(),
    prisma.customer.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.car.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        category: true,
        dailyPrice: true,
        plateNumber: true,
        operationalStatus: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
          select: { url: true, alt: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      where: {
        status: { in: [...ACTIVE_STATUSES] },
        pickupAt: { lte: now },
        returnAt: { gte: now },
      },
      select: { carId: true },
    }),
    prisma.maintenance.findMany({
      where: {
        status: { in: ["SCHEDULED", "IN_PROGRESS"] },
        startAt: { lte: now },
        endAt: { gte: now },
      },
      select: { carId: true },
    }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.contract.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.contract.count({
      where: { status: "ACTIVE", endAt: { gte: now, lte: weekAhead }, archivedAt: null },
    }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        publicRef: true,
        customerName: true,
        status: true,
        totalPrice: true,
        pickupAt: true,
        returnAt: true,
        car: { select: { name: true, brand: true, model: true } },
      },
    }),
  ]);

  const paidInMonth = (start: Date, end: Date) =>
    rangePayments
      .filter((payment) => payment.paidAt >= start && payment.paidAt < end)
      .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const revenueThisMonth = paidInMonth(monthStart, nextMonthStart);
  const revenuePrevMonth = paidInMonth(prevMonthStart, monthStart);

  const bookingCount = (start: Date, end: Date) =>
    createdDates.filter((row) => row.createdAt >= start && row.createdAt < end).length;
  const bookingsThisMonth = bookingCount(monthStart, nextMonthStart);
  const bookingsPrevMonth = bookingCount(prevMonthStart, monthStart);

  const monthly = buckets.map((bucket) => ({
    key: bucket.key,
    start: bucket.start.toISOString(),
    revenue: paidInMonth(bucket.start, bucket.end),
    bookings: bookingCount(bucket.start, bucket.end),
  }));

  const publishedIds = new Set(publishedCars.map((car) => car.id));
  const rentedIds = new Set(
    rentedBookings.map((booking) => booking.carId).filter((id) => publishedIds.has(id))
  );
  const maintenanceIds = new Set(
    maintenanceRows.map((row) => row.carId).filter((id) => publishedIds.has(id))
  );
  for (const car of publishedCars) {
    if (car.operationalStatus === "MAINTENANCE") maintenanceIds.add(car.id);
    if (car.operationalStatus === "RENTED") rentedIds.add(car.id);
  }
  const unavailableIds = new Set(
    publishedCars
      .filter(
        (car) =>
          car.operationalStatus === "UNAVAILABLE" &&
          !rentedIds.has(car.id) &&
          !maintenanceIds.has(car.id)
      )
      .map((car) => car.id)
  );
  const availableCount = Math.max(
    0,
    publishedCars.length - rentedIds.size - maintenanceIds.size - unavailableIds.size
  );

  const carLabel = (car: { name: string; brand: string; model: string }) =>
    car.name || `${car.brand} ${car.model}`;

  const statusCounts = statusCountsRaw
    .map((row) => ({ status: row.status, count: row._count._all }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  const contractCounts = Object.fromEntries(
    contractCountsRaw.map((row) => [row.status, row._count._all])
  ) as Record<string, number>;

  return (
    <OverviewDashboard
      lang={lang}
      role={user.role}
      range={range}
      rangeChoices={[...RANGE_CHOICES]}
      kpis={{
        revenue: {
          total: Number(totalRevenue._sum.amount ?? 0),
          thisMonth: revenueThisMonth,
          delta: delta(revenueThisMonth, revenuePrevMonth),
        },
        bookings: {
          total: bookingsTotal,
          thisMonth: bookingsThisMonth,
          pending: pendingBookings,
          delta: delta(bookingsThisMonth, bookingsPrevMonth),
        },
        customers: {
          total: customersTotal,
          thisMonth: customersThisMonth,
        },
        fleet: {
          published: publishedCars.length,
          available: availableCount,
          rented: rentedIds.size,
          maintenance: maintenanceIds.size,
          unavailable: unavailableIds.size,
        },
      }}
      monthly={monthly}
      statusCounts={statusCounts}
      totalBookings={statusCounts.reduce((sum, row) => sum + row.count, 0)}
      contracts={{
        active: contractCounts.ACTIVE ?? 0,
        draft: contractCounts.DRAFT ?? 0,
        completed: contractCounts.COMPLETED ?? 0,
        archived: contractCounts.ARCHIVED ?? 0,
        expiring: expiringContracts,
      }}
      fleetCars={publishedCars.slice(0, 5).map((car) => ({
        id: car.id,
        name: carLabel(car),
        category: car.category,
        plate: car.plateNumber,
        dailyPrice: Number(car.dailyPrice),
        image: car.images[0]?.url ?? null,
        imageAlt: car.images[0]?.alt ?? carLabel(car),
        status: rentedIds.has(car.id)
          ? "RENTED"
          : maintenanceIds.has(car.id)
            ? "MAINTENANCE"
            : unavailableIds.has(car.id)
              ? "UNAVAILABLE"
              : "AVAILABLE",
      }))}
      recentBookings={recentBookings.map((booking) => ({
        id: booking.id,
        ref: booking.publicRef,
        customer: booking.customerName,
        car: carLabel(booking.car),
        pickupAt: booking.pickupAt.toISOString(),
        returnAt: booking.returnAt.toISOString(),
        status: booking.status,
        amount: Number(booking.totalPrice),
      }))}
    />
  );
}
