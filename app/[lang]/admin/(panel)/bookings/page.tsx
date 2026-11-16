import type { BookingStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import { calculateRentalDuration } from "@/lib/booking-pricing";
import { AGENDA_VIEWS, isoDay, parseIsoDay, resolveRange, type AgendaView } from "@/lib/agenda";
import BookingAgenda from "@/components/admin/agenda/BookingAgenda";
import AgendaFilters from "@/components/admin/agenda/AgendaFilters";
import type {
  AgendaBooking,
  AgendaCar,
  AgendaMaintenance,
} from "@/components/admin/agenda/types";

export const dynamic = "force-dynamic";

const STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const carLabel = (car: { name: string; brand: string; model: string }) =>
  car.name || `${car.brand} ${car.model}`;

export default async function AdminBookingsAgendaPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "reservations");

  const raw = await searchParams;
  const view = AGENDA_VIEWS.includes(first(raw.view) as AgendaView)
    ? (first(raw.view) as AgendaView)
    : "week";
  const anchor = parseIsoDay(first(raw.date)) ?? new Date();
  const range = resolveRange(view, anchor);

  const status = STATUSES.includes(first(raw.status) as BookingStatus)
    ? (first(raw.status) as BookingStatus)
    : undefined;
  // An invented id would silently empty the board; ignoring it keeps the
  // result count honest about what actually filtered.
  const carIdParam = first(raw.carId);
  const locationIdParam = first(raw.locationId);
  const q = (first(raw.q) ?? "").trim().slice(0, 60);

  const where: Prisma.BookingWhereInput = {
    // Half-open overlap, identical to the availability rules: a return at
    // 10:00 and a pickup at 10:00 the same day are two distinct rentals.
    pickupAt: { lt: range.end },
    returnAt: { gt: range.start },
    ...(status ? { status } : {}),
    ...(carIdParam ? { carId: carIdParam } : {}),
    ...(locationIdParam ? { car: { locationId: locationIdParam } } : {}),
    ...(q
      ? {
          OR: [
            { customerName: { contains: q } },
            { customerPhone: { contains: q } },
            { publicRef: { contains: q } },
          ],
        }
      : {}),
  };

  const [bookings, agencies] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        car: {
          select: {
            id: true,
            name: true,
            brand: true,
            model: true,
            plateNumber: true,
          },
        },
        customer: { select: { licenseNumber: true } },
        payments: { where: { status: "PAID" }, select: { amount: true } },
        invoice: { select: { id: true, number: true } },
      },
      orderBy: { pickupAt: "asc" },
    }),
    // Only agencies that actually have a vehicle can narrow the board; with no
    // location on record the filter is not rendered at all.
    prisma.location.findMany({
      where: { cars: { some: {} } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const locationId =
    !locationIdParam || agencies.some((a) => a.id === locationIdParam)
      ? locationIdParam
      : undefined;

  const bookedCarIds = [...new Set(bookings.map((b) => b.carId))];

  const cars = await prisma.car.findMany({
    where: {
      AND: [
        ...(carIdParam ? [{ id: carIdParam }] : []),
        ...(locationId ? [{ locationId }] : []),
        // An archived vehicle keeps its history: it disappears from the board
        // only once its reservations are out of the visible period.
        { OR: [{ status: { not: "ARCHIVED" } }, { id: { in: bookedCarIds } }] },
      ],
    },
    include: { location: { select: { id: true, name: true } } },
    orderBy: [{ brand: "asc" }, { model: "asc" }],
  });

  const carIds = cars.map((car) => car.id);

  const maintenanceRows = await prisma.maintenance.findMany({
    where: {
      carId: { in: carIds },
      status: { not: "CANCELLED" },
      startAt: { lt: range.end },
      endAt: { gt: range.start },
    },
    select: {
      id: true,
      carId: true,
      type: true,
      status: true,
      startAt: true,
      endAt: true,
      provider: true,
    },
    orderBy: { startAt: "asc" },
  });

  const visibleIds = new Set(carIds);
  const visibleBookings: AgendaBooking[] = bookings
    .filter((booking) => visibleIds.has(booking.carId))
    .map((booking) => {
      const paid = booking.payments.reduce((sum, p) => sum + Number(p.amount), 0);
      const duration = calculateRentalDuration(booking.pickupAt, booking.returnAt);
      return {
        id: booking.id,
        ref: booking.publicRef,
        carId: booking.carId,
        status: booking.status,
        source: booking.source,
        startIso: booking.pickupAt.toISOString(),
        endIso: booking.returnAt.toISOString(),
        days: duration.days,
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail,
        licence: booking.customer?.licenseNumber ?? null,
        customerNotes: booking.customerNotes,
        pickupLocation: booking.pickupLocation,
        returnLocation: booking.returnLocation,
        carLabel: carLabel(booking.car),
        carModel: `${booking.car.brand} ${booking.car.model}`,
        plate: booking.car.plateNumber,
        dailyPrice: Number(booking.dailyPriceSnapshot),
        extrasTotal: Number(booking.extrasTotal),
        discount: Number(booking.discount),
        deposit: Number(booking.deposit),
        total: Number(booking.totalPrice),
        paid,
        invoice: booking.invoice
          ? { id: booking.invoice.id, number: booking.invoice.number }
          : null,
        createdIso: booking.createdAt.toISOString(),
      };
    });

  const maintenance: AgendaMaintenance[] = maintenanceRows.map((row) => ({
    id: row.id,
    carId: row.carId,
    type: row.type,
    status: row.status,
    startIso: row.startAt.toISOString(),
    endIso: row.endAt.toISOString(),
    provider: row.provider,
  }));

  const rows: AgendaCar[] = cars.map((car) => ({
    id: car.id,
    label: carLabel(car),
    model: `${car.brand} ${car.model}`,
    plate: car.plateNumber,
    archived: car.status === "ARCHIVED",
    operationalStatus: car.operationalStatus,
    agency: car.location?.name ?? null,
  }));

  const t = dict.reservations.agenda;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-admin-ink">{t.title}</h1>
        <p className="mt-1 text-xs text-admin-muted-2">{t.subtitle}</p>
      </div>

      <AgendaFilters
        lang={lang}
        view={view}
        anchorIso={isoDay(anchor)}
        status={status ?? ""}
        carId={carIdParam ?? ""}
        locationId={locationId ?? ""}
        q={q}
        cars={cars.map((car) => ({ id: car.id, label: carLabel(car) }))}
        agencies={agencies}
      />

      <BookingAgenda
        lang={lang}
        view={view}
        anchorIso={isoDay(anchor)}
        filters={{
          status: status ?? "",
          carId: carIdParam ?? "",
          locationId: locationId ?? "",
          q,
        }}
        cars={rows}
        bookings={visibleBookings}
        maintenance={maintenance}
        resultCount={visibleBookings.length}
      />
    </div>
  );
}
