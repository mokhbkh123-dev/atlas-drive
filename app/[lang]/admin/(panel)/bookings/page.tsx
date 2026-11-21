import type { BookingStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { can, requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import { calculateRentalDuration } from "@/lib/booking-pricing";
import { AGENDA_VIEWS, isoDay, parseIsoDay, resolveRange, type AgendaView } from "@/lib/agenda";
import { dateParam } from "@/lib/utils";
import BookingAgenda from "@/components/admin/agenda/BookingAgenda";
import type {
  AgendaBooking,
  AgendaCar,
  AgendaMaintenance,
} from "@/components/admin/agenda/types";
import ReservationsHeader from "@/components/admin/bookings/ReservationsHeader";
import ReservationsKpis from "@/components/admin/bookings/ReservationsKpis";
import ReservationTabs, { type ReservationTab } from "@/components/admin/bookings/ReservationTabs";
import ReservationsFilters from "@/components/admin/bookings/ReservationsFilters";
import ReservationsTable from "@/components/admin/bookings/ReservationsTable";
import ReservationPagination from "@/components/admin/bookings/ReservationPagination";
import VehicleBoard from "@/components/admin/bookings/VehicleBoard";
import type {
  PaymentState,
  ReservationRow,
  ReservationStats,
} from "@/components/admin/bookings/types";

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

const PAGE_SIZE = 5;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const carLabel = (car: { name: string; brand: string; model: string }) =>
  car.name || `${car.brand} ${car.model}`;

const bookingInclude = {
  car: {
    select: {
      id: true,
      name: true,
      brand: true,
      model: true,
      plateNumber: true,
      images: {
        select: { url: true, isPrimary: true, sortOrder: true },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 1,
      },
    },
  },
  customer: { select: { licenseNumber: true } },
  payments: { select: { amount: true, status: true } },
  invoice: { select: { id: true, number: true } },
  contract: { select: { id: true, number: true, status: true } },
} satisfies Prisma.BookingInclude;

type BookingWithRelations = Prisma.BookingGetPayload<{ include: typeof bookingInclude }>;

function mapRow(booking: BookingWithRelations): ReservationRow {
  const total = Number(booking.totalPrice);
  const paid = booking.payments
    .filter((payment) => payment.status === "PAID")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
  const refunded = booking.payments
    .filter((payment) => payment.status === "REFUNDED" || payment.status === "PARTIAL_REFUND")
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const payment: PaymentState =
    refunded > 0 && paid <= 0
      ? "refunded"
      : paid <= 0
        ? "unpaid"
        : paid >= total - 0.001
          ? "paid"
          : "partial";

  const duration = calculateRentalDuration(booking.pickupAt, booking.returnAt);

  return {
    id: booking.id,
    ref: booking.publicRef,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    customerEmail: booking.customerEmail,
    customerNotes: booking.customerNotes,
    licence: booking.customer?.licenseNumber ?? null,
    carId: booking.carId,
    carLabel: carLabel(booking.car),
    carModel: `${booking.car.brand} ${booking.car.model}`,
    plate: booking.car.plateNumber,
    image: booking.car.images[0]?.url ?? null,
    pickupIso: booking.pickupAt.toISOString(),
    returnIso: booking.returnAt.toISOString(),
    days: duration.days,
    dailyPrice: Number(booking.dailyPriceSnapshot),
    extrasTotal: Number(booking.extrasTotal),
    discount: Number(booking.discount),
    deposit: Number(booking.deposit),
    total,
    paid,
    payment,
    status: booking.status,
    source: booking.source,
    pickupLocation: booking.pickupLocation,
    returnLocation: booking.returnLocation,
    createdIso: booking.createdAt.toISOString(),
    invoice: booking.invoice ? { id: booking.invoice.id, number: booking.invoice.number } : null,
    contract: booking.contract
      ? { id: booking.contract.id, number: booking.contract.number, status: booking.contract.status }
      : null,
  };
}

function toAgendaBooking(row: ReservationRow): AgendaBooking {
  return {
    id: row.id,
    ref: row.ref,
    carId: row.carId,
    status: row.status,
    source: row.source,
    startIso: row.pickupIso,
    endIso: row.returnIso,
    days: row.days,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    licence: row.licence,
    customerNotes: row.customerNotes,
    pickupLocation: row.pickupLocation,
    returnLocation: row.returnLocation,
    carLabel: row.carLabel,
    carModel: row.carModel,
    plate: row.plate,
    dailyPrice: row.dailyPrice,
    extrasTotal: row.extrasTotal,
    discount: row.discount,
    deposit: row.deposit,
    total: row.total,
    paid: row.paid,
    payment: row.payment,
    contract: row.contract,
    invoice: row.invoice,
    createdIso: row.createdIso,
  };
}

export default async function AdminBookingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const user = await requireModule(lang, "reservations");
  const canContracts = can(user.role, "contracts");

  const raw = await searchParams;
  const tabParam = first(raw.tab);
  const tab: ReservationTab =
    tabParam === "agenda" || tabParam === "vehicles" ? tabParam : "list";

  const statusParam = first(raw.status);
  const status = STATUSES.includes(statusParam as BookingStatus)
    ? (statusParam as BookingStatus)
    : "";
  const carId = (first(raw.carId) ?? "").trim();
  const client = (first(raw.client) ?? "").trim().slice(0, 60);
  const from = dateParam(first(raw.from));
  const to = dateParam(first(raw.to));
  const pageParam = Number.parseInt(first(raw.page) ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const overlap: Prisma.BookingWhereInput = {};
  if (from) {
    overlap.returnAt = { gt: parseIsoDay(from)! };
  }
  if (to) {
    const end = parseIsoDay(to)!;
    end.setDate(end.getDate() + 1);
    overlap.pickupAt = { lt: end };
  }

  const listWhere: Prisma.BookingWhereInput = {
    ...(status ? { status } : {}),
    ...(carId ? { carId } : {}),
    ...(client
      ? {
          OR: [
            { customerName: { contains: client } },
            { customerPhone: { contains: client } },
            { publicRef: { contains: client } },
          ],
        }
      : {}),
    ...overlap,
  };

  const now = new Date();
  const monthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthKeys: string[] = Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return `${month.getFullYear()}-${month.getMonth()}`;
  });

  const [statusGroups, recentForTrend, cars, clientsRows, customers] = await Promise.all([
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.booking.findMany({
      where: { createdAt: { gte: monthsStart } },
      select: { createdAt: true, status: true },
    }),
    prisma.car.findMany({
      select: { id: true, name: true, brand: true, model: true },
      orderBy: [{ brand: "asc" }, { model: "asc" }],
    }),
    prisma.booking.findMany({
      select: { customerName: true },
      distinct: ["customerName"],
      orderBy: { customerName: "asc" },
    }),
    prisma.customer.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
  ]);

  const countOf = (value: BookingStatus) =>
    statusGroups.find((group) => group.status === value)?._count._all ?? 0;

  const counts = {
    total: statusGroups.reduce((sum, group) => sum + group._count._all, 0),
    confirmed: countOf("CONFIRMED"),
    pending: countOf("PENDING"),
    cancelled: countOf("CANCELLED"),
  };

  const series: ReservationStats["series"] = {
    total: Array(6).fill(0),
    confirmed: Array(6).fill(0),
    pending: Array(6).fill(0),
    cancelled: Array(6).fill(0),
  };
  for (const booking of recentForTrend) {
    const key = `${booking.createdAt.getFullYear()}-${booking.createdAt.getMonth()}`;
    const index = monthKeys.indexOf(key);
    if (index === -1) continue;
    series.total[index] += 1;
    if (booking.status === "CONFIRMED") series.confirmed[index] += 1;
    if (booking.status === "PENDING") series.pending[index] += 1;
    if (booking.status === "CANCELLED") series.cancelled[index] += 1;
  }

  const previous = series.total[4] ?? 0;
  const current = series.total[5] ?? 0;
  const trend =
    previous > 0
      ? (() => {
          const percent = ((current - previous) / previous) * 100;
          return {
            percent,
            direction:
              Math.abs(percent) < 0.05
                ? ("flat" as const)
                : percent > 0
                  ? ("up" as const)
                  : ("down" as const),
          };
        })()
      : null;

  const stats: ReservationStats = { counts, series, trend };

  const clientOptions = [
    ...new Set([
      ...clientsRows.map((row) => row.customerName).filter(Boolean),
      ...customers.map((customer) => customer.name).filter(Boolean),
    ]),
  ].sort((a, b) => a.localeCompare(b, lang));

  const carOptions = cars.map((car) => ({
    id: car.id,
    label: carLabel(car),
  }));

  // Shared filters kept across the list / agenda / by-vehicle tabs.
  const shared: Record<string, string> = {
    ...(status ? { status } : {}),
    ...(carId ? { carId } : {}),
  };
  const listFilters: Record<string, string> = {
    ...shared,
    ...(client ? { client } : {}),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
  };
  const query = (values: Record<string, string>) => new URLSearchParams(values).toString();
  const tabHrefs: Record<ReservationTab, string> = {
    list: `/${lang}/admin/bookings?${query({ ...listFilters, tab: "list" })}`,
    agenda: `/${lang}/admin/bookings?${query({
      ...shared,
      tab: "agenda",
      view: "week",
      date: isoDay(new Date()),
    })}`,
    vehicles: `/${lang}/admin/bookings?${query({ ...listFilters, tab: "vehicles" })}`,
  };

  const listTotal = await prisma.booking.count({ where: listWhere });
  const pages = Math.max(1, Math.ceil(listTotal / PAGE_SIZE));
  const safePage = Math.min(page, pages);

  const listRows =
    tab === "list"
      ? (
          await prisma.booking.findMany({
            where: listWhere,
            include: bookingInclude,
            orderBy: [{ createdAt: "desc" }],
            skip: (safePage - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
          })
        ).map(mapRow)
      : [];

  const vehicleRows =
    tab === "vehicles"
      ? (
          await prisma.booking.findMany({
            where: listWhere,
            include: bookingInclude,
            orderBy: [{ createdAt: "desc" }],
          })
        ).map(mapRow)
      : [];

  // --- Agenda tab (existing board, unchanged behaviour) -------------------
  let agenda: {
    view: AgendaView;
    anchorIso: string;
    bookings: AgendaBooking[];
    cars: AgendaCar[];
    maintenance: AgendaMaintenance[];
    agencies: { id: string; name: string }[];
    q: string;
    locationId: string;
    focusId: string | null;
  } | null = null;

  if (tab === "agenda") {
    const view = AGENDA_VIEWS.includes(first(raw.view) as AgendaView)
      ? (first(raw.view) as AgendaView)
      : "week";
    const anchor = parseIsoDay(first(raw.date)) ?? new Date();
    const range = resolveRange(view, anchor);
    const q = (first(raw.q) ?? "").trim().slice(0, 60);
    const locationIdParam = first(raw.locationId);

    const agendaWhere: Prisma.BookingWhereInput = {
      // Half-open overlap, identical to the availability rules: a return at
      // 10:00 and a pickup at 10:00 the same day are two distinct rentals.
      pickupAt: { lt: range.end },
      returnAt: { gt: range.start },
      ...(status ? { status } : {}),
      ...(carId ? { carId } : {}),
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

    const [agendaBookings, agencies] = await Promise.all([
      prisma.booking.findMany({
        where: agendaWhere,
        include: bookingInclude,
        orderBy: { pickupAt: "asc" },
      }),
      // Only agencies that actually have a vehicle can narrow the board.
      prisma.location.findMany({
        where: { cars: { some: {} } },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    // An invented id would silently empty the board; ignoring it keeps the
    // result count honest about what actually filtered.
    const locationId =
      !locationIdParam || agencies.some((agency) => agency.id === locationIdParam)
        ? (locationIdParam ?? "")
        : "";

    const bookedCarIds = [...new Set(agendaBookings.map((booking) => booking.carId))];
    const agendaCars = await prisma.car.findMany({
      where: {
        AND: [
          ...(carId ? [{ id: carId }] : []),
          ...(locationId ? [{ locationId }] : []),
          // An archived vehicle keeps its history: it disappears from the board
          // only once its reservations are out of the visible period.
          { OR: [{ status: { not: "ARCHIVED" } }, { id: { in: bookedCarIds } }] },
        ],
      },
      include: {
        location: { select: { id: true, name: true } },
        images: {
          select: { url: true, isPrimary: true, sortOrder: true },
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          take: 1,
        },
      },
      orderBy: [{ brand: "asc" }, { model: "asc" }],
    });

    const carIds = agendaCars.map((car) => car.id);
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
    const visibleBookings: AgendaBooking[] = agendaBookings
      .filter((booking) => visibleIds.has(booking.carId))
      .map((booking) => toAgendaBooking(mapRow(booking)));

    // The side panel opens on the reservation whose pickup is closest to now:
    // the one an administrator is most likely to act on. Ties keep query order.
    const nowMs = Date.now();
    const focusBooking = visibleBookings
      .slice()
      .sort(
        (a, b) =>
          Math.abs(new Date(a.startIso).getTime() - nowMs) -
          Math.abs(new Date(b.startIso).getTime() - nowMs)
      )[0];

    agenda = {
      view,
      anchorIso: isoDay(anchor),
      bookings: visibleBookings,
      focusId: focusBooking?.id ?? null,
      cars: agendaCars.map((car) => ({
        id: car.id,
        label: carLabel(car),
        model: `${car.brand} ${car.model}`,
        plate: car.plateNumber,
        image: car.images[0]?.url ?? null,
        archived: car.status === "ARCHIVED",
        operationalStatus: car.operationalStatus,
        agency: car.location?.name ?? null,
      })),
      maintenance: maintenanceRows.map((row) => ({
        id: row.id,
        carId: row.carId,
        type: row.type,
        status: row.status,
        startIso: row.startAt.toISOString(),
        endIso: row.endAt.toISOString(),
        provider: row.provider,
      })),
      agencies,
      q,
      locationId,
    };
  }

  return (
    <div className="flex flex-col gap-[var(--bk-gap)] [--bk-gap:clamp(10px,0.78vw,14px)]">
      <ReservationsHeader lang={lang} />
      <ReservationsKpis lang={lang} stats={stats} />
      <ReservationTabs lang={lang} active={tab} hrefs={tabHrefs} />

      {tab === "agenda" && agenda ? (
        <BookingAgenda
          lang={lang}
          view={agenda.view}
          anchorIso={agenda.anchorIso}
          filters={{
            status,
            carId,
            locationId: agenda.locationId,
            q: agenda.q,
          }}
          cars={agenda.cars}
          carChoices={carOptions}
          agencies={agenda.agencies}
          bookings={agenda.bookings}
          maintenance={agenda.maintenance}
          defaultSelectedId={agenda.focusId}
          nowIso={new Date().toISOString()}
          canContracts={canContracts}
        />
      ) : (
        <>
          <ReservationsFilters
            lang={lang}
            tab={tab === "vehicles" ? "vehicles" : "list"}
            values={{
              from: from ?? "",
              to: to ?? "",
              carId,
              client,
              status,
            }}
            cars={carOptions}
            clients={clientOptions}
          />
          {tab === "list" ? (
            <ReservationsTable
              lang={lang}
              rows={listRows}
              footer={
                <ReservationPagination
                  lang={lang}
                  page={safePage}
                  pageSize={PAGE_SIZE}
                  total={listTotal}
                  basePath={`/${lang}/admin/bookings`}
                  params={{ ...listFilters, tab: "list" }}
                />
              }
            />
          ) : (
            <VehicleBoard lang={lang} rows={vehicleRows} />
          )}
        </>
      )}
    </div>
  );
}
