import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { resolveLocale } from "@/i18n";
import ContractForm from "@/components/admin/contracts/ContractForm";

export const dynamic = "force-dynamic";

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
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({
      where: { archivedAt: null },
      select: { id: true, name: true },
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
        carId: true,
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
      }))}
      customers={customers}
      bookings={bookings.map((booking) => ({
        id: booking.id,
        ref: booking.publicRef,
        customerId: booking.customerId,
        customerName: booking.customerName,
        carId: booking.carId,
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
