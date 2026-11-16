import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import { RESERVED_BOOKING_STATUSES } from "@/lib/booking-availability";
import AtlasDashboard from "@/components/admin/dashboard/atlas-dashboard";
import type { BookingStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

/** Bookings whose contracted total still counts toward the estimate. */
const BILLABLE_STATUSES: BookingStatus[] = [...RESERVED_BOOKING_STATUSES, "COMPLETED"];

/** The chart range selector only offers these, so the query can never be a number. */
const RANGE_CHOICES = [6, 12] as const;
const DEFAULT_RANGE = 6;

/**
 * Month buckets [oldest..newest] labelled by their `YYYY-MM` key. Built here so
 * the client component never has to guess which months the series covers.
 */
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

/**
 * Month-over-month change of a count. `null` when it would be a lie: nothing
 * happened this month, or there is no previous month to compare against.
 */
function monthDelta(current: number, previous: number) {
  if (current === 0 || previous === 0) return null;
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
  const prevMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const [
    publishedCars,
    totalCars,
    pendingRequests,
    confirmedBookings,
    ongoingRentals,
    collected,
    createdDates,
    statusCountsRaw,
    recentBookings,
    upcomingBookings,
    carsThisMonth,
    carsPrevMonth,
    coverImage,
  ] = await Promise.all([
    prisma.car.count({ where: { status: "PUBLISHED" } }),
    prisma.car.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: { in: ["CONFIRMED", "READY_FOR_PICKUP"] } } }),
    prisma.booking.count({ where: { status: "IN_PROGRESS" } }),
    // Only money that exists as a recorded payment is "encaissée" (PRD 193).
    prisma.payment.aggregate({
      where: { status: "PAID" },
      _sum: { amount: true },
    }),
    prisma.booking.findMany({ select: { createdAt: true } }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { car: true },
    }),
    // Next pickups: the soonest vehicles that are actually held, so the desk
    // knows what to prepare. A pending enquiry has no slot yet.
    prisma.booking.findMany({
      where: {
        status: { in: RESERVED_BOOKING_STATUSES },
        pickupAt: { gte: now },
      },
      take: 5,
      orderBy: { pickupAt: "asc" },
      include: { car: true },
    }),
    prisma.car.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.car.count({ where: { createdAt: { gte: prevMonthStart, lt: monthStart } } }),
    // The fleet photo on the vehicles card: a real cover image of a real
    // published vehicle, newest first.
    prisma.carImage.findFirst({
      where: { isPrimary: true, car: { status: "PUBLISHED" } },
      orderBy: { car: { createdAt: "desc" } },
      select: { url: true, alt: true, car: { select: { name: true, brand: true, model: true } } },
    }),
  ]);

  const estimated = await prisma.booking.aggregate({
    where: { status: { in: BILLABLE_STATUSES } },
    _sum: { totalPrice: true },
  });

  const buckets = monthBuckets(now, range);
  const monthly = buckets.map((bucket) => ({
    month: bucket.key,
    count: createdDates.filter((b) => b.createdAt >= bucket.start && b.createdAt < bucket.end).length,
  }));

  const bookingsThisMonth = createdDates.filter((b) => b.createdAt >= monthStart).length;
  const bookingsPrevMonth = createdDates.filter(
    (b) => b.createdAt >= prevMonthStart && b.createdAt < monthStart
  ).length;

  const label = (car: { name: string | null; brand: string; model: string } | null) =>
    car ? car.name || `${car.brand} ${car.model}` : "-";

  const statusCounts = statusCountsRaw
    .map((row) => ({ status: row.status, count: row._count._all }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  const mapBooking = (b: (typeof recentBookings)[number]) => ({
    id: b.id,
    publicRef: b.publicRef,
    customerName: b.customerName,
    carName: label(b.car),
    pickupAt: b.pickupAt,
    returnAt: b.returnAt,
    pickupLocation: b.pickupLocation,
    status: b.status,
    totalPrice: Number(b.totalPrice),
  });

  return (
    <AtlasDashboard
      lang={lang}
      role={user.role}
      range={range}
      rangeChoices={[...RANGE_CHOICES]}
      stats={{
        publishedCars,
        totalCars,
        pendingRequests,
        confirmedBookings,
        ongoingRentals,
        collected: Number(collected._sum.amount ?? 0),
        estimated: Number(estimated._sum.totalPrice ?? 0),
      }}
      trends={{
        // Vehicles entering the catalogue, month over month. Publication itself
        // is not timestamped, so this is the closest real signal.
        cars: monthDelta(carsThisMonth, carsPrevMonth),
        bookings: monthDelta(bookingsThisMonth, bookingsPrevMonth),
      }}
      cover={
        coverImage
          ? { url: coverImage.url, alt: coverImage.alt ?? label(coverImage.car) }
          : null
      }
      monthly={monthly}
      statusCounts={statusCounts}
      totalBookings={statusCounts.reduce((sum, row) => sum + row.count, 0)}
      recentBookings={recentBookings.map(mapBooking)}
      upcomingBookings={upcomingBookings.map(mapBooking)}
    />
  );
}
