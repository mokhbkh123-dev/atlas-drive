import Link from "next/link";
import { Plus } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import FleetTable from "@/components/admin/fleet/FleetTable";
import type { FleetRow } from "@/components/admin/fleet/types";

const ACTIVE_BOOKING_STATUSES = [
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "IN_PROGRESS",
] as const;

export default async function AdminCarsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "fleet");
  const t = getDict(lang).fleet.list;

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [cars, locations] = await Promise.all([
    prisma.car.findMany({
      select: {
        id: true,
        slug: true,
        brand: true,
        model: true,
        name: true,
        year: true,
        category: true,
        transmission: true,
        fuelType: true,
        seats: true,
        doors: true,
        dailyPrice: true,
        dailyPrice1to6: true,
        dailyPrice7plus: true,
        status: true,
        operationalStatus: true,
        locationId: true,
        location: { select: { id: true, name: true, city: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        _count: { select: { bookings: true, maintenances: true } },
        createdAt: true,
        plateNumber: true,
        hasInsurance: true,
        isExcellentCondition: true,
        hasBabySeat: true,
        hasSecondDriver: true,
        hasRoofBars: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.location.findMany({
      where: { isActive: true },
      select: { id: true, name: true, city: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const carIds = cars.map((car) => car.id);

  const [activeBookings, activeMaintenance] = await Promise.all([
    prisma.booking.findMany({
      where: {
        carId: { in: carIds },
        status: { in: [...ACTIVE_BOOKING_STATUSES] },
        pickupAt: { lte: now },
        returnAt: { gte: now },
      },
      select: { carId: true },
    }),
    prisma.maintenance.findMany({
      where: {
        carId: { in: carIds },
        status: { in: ["SCHEDULED", "IN_PROGRESS"] },
        startAt: { lte: endOfToday },
        endAt: { gte: startOfToday },
      },
      select: { carId: true },
    }),
  ]);

  const rentedCarIds = new Set(activeBookings.map((booking) => booking.carId));
  const maintenanceCarIds = new Set(
    activeMaintenance.map((maintenance) => maintenance.carId)
  );

  const rows: FleetRow[] = cars.map((car) => {
    const primary = car.images[0] ?? null;
    return {
      id: car.id,
      name: car.name || `${car.brand} ${car.model}`,
      brand: car.brand,
      model: car.model,
      year: car.year,
      plateNumber: car.plateNumber ?? null,
      category: car.category,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      doors: car.doors,
      dailyPrice: Number(car.dailyPrice),
      dailyPrice1to6: car.dailyPrice1to6 ? Number(car.dailyPrice1to6) : null,
      dailyPrice7plus: car.dailyPrice7plus ? Number(car.dailyPrice7plus) : null,
      status: car.status,
      locationId: car.locationId,
      locationName: car.location?.name ?? null,
      imageUrl: primary?.url ?? null,
      imageAlt: primary?.alt ?? null,
      availability: rentedCarIds.has(car.id)
        ? "rented"
        : maintenanceCarIds.has(car.id)
          ? "maintenance"
          : car.operationalStatus === "UNAVAILABLE"
            ? "unavailable"
            : car.operationalStatus === "MAINTENANCE"
              ? "maintenance"
              : car.operationalStatus === "RENTED"
                ? "rented"
                : "available",
      bookingsCount: car._count.bookings,
      maintenancesCount: car._count.maintenances,
      createdAt: car.createdAt.toISOString(),
      // Advantages
      hasInsurance: car.hasInsurance,
      isExcellentCondition: car.isExcellentCondition,
      hasBabySeat: car.hasBabySeat,
      hasSecondDriver: car.hasSecondDriver,
      hasRoofBars: car.hasRoofBars,
    };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-admin-ink">{t.title}</h1>
          <p className="mt-1 text-xs text-admin-muted">{t.subtitle}</p>
        </div>
        <Link
          href={`/${lang}/admin/cars/new`}
          className="inline-flex items-center gap-1.5 rounded bg-admin-gold px-3 py-1.5 text-xs font-medium text-admin-on-gold hover:bg-admin-gold-light transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.add}
        </Link>
      </div>

      <FleetTable lang={lang} rows={rows} locations={locations} />
    </div>
  );
}
