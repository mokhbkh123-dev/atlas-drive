import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import BookingForm from "@/components/admin/bookings/BookingForm";

export const dynamic = "force-dynamic";

const DATETIME_INPUT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function NewBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "reservations");

  const cars = await prisma.car.findMany({
    where: { status: { in: ["PUBLISHED", "DRAFT"] } },
    orderBy: [{ brand: "asc" }, { model: "asc" }],
    select: {
      id: true,
      name: true,
      brand: true,
      model: true,
      plateNumber: true,
      dailyPrice: true,
      dailyPrice1to6: true,
      dailyPrice7plus: true,
      status: true,
    },
  });

  const carsForForm = cars.map((car) => ({
    ...car,
    dailyPrice: Number(car.dailyPrice),
    dailyPrice1to6: Number(car.dailyPrice1to6 || car.dailyPrice),
    dailyPrice7plus: Number(car.dailyPrice7plus || car.dailyPrice),
  }));

  // Coming from an agenda slot: the vehicle, the period and the agency are
  // already known, the administrator only fills in the customer.
  const raw = await searchParams;
  const car = cars.find((row) => row.id === first(raw.carId));

  const text = (value: string | undefined) => (value ?? "").trim().slice(0, 120);
  const period = (value: string | undefined) =>
    value && DATETIME_INPUT.test(value) && !Number.isNaN(new Date(value).getTime())
      ? value
      : undefined;
  const from = period(first(raw.pickupAt));
  const to = period(first(raw.returnAt));
  const pickupLocation = text(first(raw.pickupLocation));
  const returnLocation = text(first(raw.returnLocation));

  const initial = {
    ...(car ? { carId: car.id, dailyPrice: String(Number(car.dailyPrice)) } : {}),
    ...(from ? { pickupAt: from } : {}),
    ...(to ? { returnAt: to } : {}),
    ...(pickupLocation ? { pickupLocation } : {}),
    ...(returnLocation ? { returnLocation } : {}),
  };

  return (
    <div className="max-w-5xl mx-auto">
      <BookingForm lang={lang} cars={carsForForm} initial={initial} />
    </div>
  );
}
