import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";
import { nextContractNumber } from "@/lib/contract-number";
import { parseContractState } from "@/lib/contract-fields";

function parseDate(value: unknown): Date | null {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function money(value: unknown): number | null {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

/** The customer record stores a single full name; the agreement splits it. */
function splitName(full: string | null | undefined): { firstName: string | null; lastName: string | null } {
  const trimmed = (full || "").trim();
  if (!trimmed) return { firstName: null, lastName: null };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: null };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export async function POST(req: NextRequest) {
  const auth = await apiAuth("contracts");
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { error: "Corps JSON invalide", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }

  const bookingId = typeof body.bookingId === "string" && body.bookingId ? body.bookingId : null;
  const customerId =
    typeof body.customerId === "string" && body.customerId ? body.customerId : null;
  let carId = typeof body.carId === "string" && body.carId ? body.carId : null;

  const booking = bookingId
    ? await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          contract: { select: { id: true } },
          customer: { select: { name: true, phone: true, email: true, licenseNumber: true } },
        },
      })
    : null;
  if (bookingId && !booking) {
    return NextResponse.json(
      { error: "Réservation introuvable", code: "BOOKING_NOT_FOUND" },
      { status: 404 }
    );
  }
  if (booking?.contract) {
    return NextResponse.json(
      { error: "Cette réservation possède déjà un contrat", code: "CONTRACT_EXISTS" },
      { status: 409 }
    );
  }
  if (!carId && booking) carId = booking.carId;

  const startAt = parseDate(body.startAt) ?? booking?.pickupAt ?? null;
  const endAt = parseDate(body.endAt) ?? booking?.returnAt ?? null;
  const dailyRate = money(body.dailyRate) ?? (booking ? Number(booking.dailyPriceSnapshot) : null);
  const deposit = money(body.deposit ?? 0);

  if (!carId || !startAt || !endAt || dailyRate === null || deposit === null) {
    return NextResponse.json(
      { error: "Véhicule, dates et tarif sont obligatoires", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }
  if (endAt <= startAt) {
    return NextResponse.json(
      { error: "La date de fin doit être après la date de début", code: "INVALID_DATES" },
      { status: 400 }
    );
  }

  const car = await prisma.car.findUnique({
    where: { id: carId },
    select: {
      id: true,
      brand: true,
      model: true,
      plateNumber: true,
      category: true,
      fuelType: true,
      mileage: true,
      deposit: true,
    },
  });
  if (!car) {
    return NextResponse.json(
      { error: "Véhicule introuvable", code: "CAR_NOT_FOUND" },
      { status: 404 }
    );
  }

  const party =
    booking?.customer ??
    (customerId
      ? await prisma.customer.findUnique({
          where: { id: customerId },
          select: { name: true, phone: true, email: true, licenseNumber: true },
        })
      : null);

  const days = Math.max(1, Math.ceil((endAt.getTime() - startAt.getTime()) / 86_400_000));
  const total = Math.round(dailyRate * days * 100) / 100;
  const customerFullName = booking?.customerName || party?.name || null;
  const customerNameParts = splitName(customerFullName);

  // The one-page form sends the editor fields together with the rental data.
  const state = parseContractState(body, {
    customerFirstName: customerNameParts.firstName,
    customerLastName: customerNameParts.lastName,
  });
  if (!state.ok) return state.response;

  try {
    const contract = await prisma.contract.create({
      data: {
        number: await nextContractNumber(),
        bookingId,
        customerId: customerId ?? booking?.customerId ?? null,
        carId,
        startAt,
        endAt,
        dailyRate,
        total,
        deposit,
        pickupLocation:
          (typeof body.pickupLocation === "string" && body.pickupLocation.trim()) ||
          booking?.pickupLocation ||
          null,
        returnLocation:
          (typeof body.returnLocation === "string" && body.returnLocation.trim()) ||
          booking?.returnLocation ||
          null,
        notes: typeof body.notes === "string" ? body.notes.slice(0, 2000) : null,
        customerName: customerFullName,
        customerFirstName: customerNameParts.firstName,
        customerLastName: customerNameParts.lastName,
        customerPhone: booking?.customerPhone || party?.phone || null,
        customerEmail: booking?.customerEmail || party?.email || null,
        customerLicense: party?.licenseNumber || null,
        carBrand: car.brand,
        carModel: car.model,
        carPlate: car.plateNumber,
        carCategory: car.category,
        carFuel: car.fuelType,
        kmStart: car.mileage ?? null,
        ...state.data,
        createdById: auth.user.id,
      },
    });

    await logActivity(auth.user, {
      action: "contract.created",
      entityType: "Contract",
      entityId: contract.id,
      summary: `Contrat ${contract.number} créé`,
    });

    return NextResponse.json({ success: true, contract }, { status: 201 });
  } catch (error) {
    console.error("Create contract error:", error);
    return NextResponse.json(
      { error: "Impossible de créer le contrat", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
