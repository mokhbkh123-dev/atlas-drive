import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import ContractForm from "@/components/admin/contracts/ContractForm";

export const dynamic = "force-dynamic";

/** Vehicle details the agreement snapshots, shaped for the form's prefill. */
function vehicleDetails(car: {
  plateNumber: string | null;
  category: string;
  fuelType: string;
  mileage: number | null;
}) {
  return {
    plateNumber: car.plateNumber ?? "",
    category: car.category,
    fuel: car.fuelType,
    mileage: car.mileage !== null ? String(car.mileage) : "",
  };
}

export default async function NewContractPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "contracts");

  const [cars, customers, bookings] = await Promise.all([
    prisma.car.findMany({
      where: { status: { not: "ARCHIVED" } },
      select: {
        id: true,
        name: true,
        brand: true,
        model: true,
        dailyPrice: true,
        deposit: true,
        plateNumber: true,
        category: true,
        fuelType: true,
        mileage: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({
      where: { archivedAt: null },
      select: { id: true, name: true, phone: true, email: true, licenseNumber: true },
      orderBy: { name: "asc" },
      take: 200,
    }),
    prisma.booking.findMany({
      where: {
        status: { notIn: ["CANCELLED", "REJECTED"] },
        contract: null,
      },
      select: {
        id: true,
        publicRef: true,
        customerId: true,
        customerName: true,
        customerPhone: true,
        customerEmail: true,
        customer: { select: { phone: true, email: true, licenseNumber: true } },
        carId: true,
        car: { select: { plateNumber: true, category: true, fuelType: true, mileage: true } },
        pickupAt: true,
        returnAt: true,
        pickupLocation: true,
        returnLocation: true,
        dailyPriceSnapshot: true,
        deposit: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <ContractForm
      lang={lang}
      cars={cars.map((car) => ({
        id: car.id,
        label: car.name || `${car.brand} ${car.model}`,
        dailyPrice: Number(car.dailyPrice),
        deposit: Number(car.deposit),
        ...vehicleDetails(car),
      }))}
      customers={customers.map((customer) => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email ?? "",
        licenseNumber: customer.licenseNumber ?? "",
      }))}
      bookings={bookings.map((booking) => ({
        id: booking.id,
        ref: booking.publicRef,
        customerId: booking.customerId,
        tenant: {
          name: booking.customerName,
          phone: booking.customerPhone || booking.customer?.phone || "",
          email: booking.customerEmail || booking.customer?.email || "",
          licenseNumber: booking.customer?.licenseNumber ?? "",
        },
        carId: booking.carId,
        ...vehicleDetails(booking.car),
        pickupAt: booking.pickupAt.toISOString(),
        returnAt: booking.returnAt.toISOString(),
        pickupLocation: booking.pickupLocation,
        returnLocation: booking.returnLocation,
        dailyPrice: Number(booking.dailyPriceSnapshot),
        deposit: Number(booking.deposit),
      }))}
    />
  );
}
