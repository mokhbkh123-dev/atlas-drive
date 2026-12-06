import { NextRequest, NextResponse } from "next/server";

import {
  CAR_STATUSES,
  coverIndexOf,
  parseCarPayload,
  prismaErrorCode,
  uniqueConflict,
  type CarStatusValue,
} from "@/components/admin/fleet/car-schema";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/prisma";
import { revalidatePublicPages } from "@/lib/revalidate-public";
import { apiAuth, requireRoles } from "@/lib/rbac";
import { slugify } from "@/lib/utils";

const CAR_SELECT = {
  id: true,
  brand: true,
  model: true,
  name: true,
  plateNumber: true,
} as const;

function validationError(message: string) {
  return NextResponse.json(
    { error: message, code: "VALIDATION" },
    { status: 400 }
  );
}

function notFoundError() {
  return NextResponse.json(
    { error: "Véhicule introuvable", code: "NOT_FOUND" },
    { status: 404 }
  );
}

async function uniqueSlug(base: string, excludeId: string): Promise<string> {
  const root = base || "vehicule";
  let slug = root;
  let counter = 2;
  while (
    await prisma.car.findFirst({
      where: { slug, id: { not: excludeId } },
      select: { id: true },
    })
  ) {
    slug = `${root}-${counter}`;
    counter += 1;
  }
  return slug;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return validationError("Corps de requête invalide");
  }

  const existing = await prisma.car.findUnique({
    where: { id },
    select: {
      ...CAR_SELECT,
      slug: true,
      status: true,
    },
  });
  if (!existing) return notFoundError();

  const isRecord =
    typeof body === "object" && body !== null && !Array.isArray(body);
  const record = isRecord ? (body as Record<string, unknown>) : {};
  const statusOnly =
    typeof record.status === "string" && record.brand === undefined;

  // Archive / unarchive: only the status is sent by the detail page.
  if (statusOnly) {
    const status = record.status as string;
    if (!(CAR_STATUSES as readonly string[]).includes(status)) {
      return validationError("Statut invalide");
    }
    try {
      const car = await prisma.car.update({
        where: { id },
        data: { status: status as CarStatusValue },
      });
      await logActivity(auth.user, {
        action: "fleet.car.updated",
        entityType: "Car",
        entityId: car.id,
        summary: `Statut du véhicule ${car.brand} ${car.model} (${car.name}) : ${status}`,
      });
      revalidatePublicPages();
      return NextResponse.json({ success: true, car });
    } catch (error) {
      console.error("Update car status error:", error);
      return NextResponse.json(
        { error: "Erreur serveur", code: "SERVER_ERROR" },
        { status: 500 }
      );
    }
  }

  const parsed = parseCarPayload(body);
  if (!parsed.ok) return validationError(parsed.message);
  const data = parsed.value;

  try {
    if (data.locationId) {
      const location = await prisma.location.findUnique({
        where: { id: data.locationId },
        select: { id: true },
      });
      if (!location) {
        return validationError("Agence introuvable");
      }
    }

    const slug =
      data.name !== existing.name
        ? await uniqueSlug(
            slugify(`${data.brand}-${data.model}-${data.name}`),
            id
          )
        : existing.slug;

    const car = await prisma.$transaction(async (tx) => {
      const updated = await tx.car.update({
        where: { id },
        data: {
          slug,
          brand: data.brand,
          model: data.model,
          name: data.name,
          year: data.year,
          category: data.category,
          transmission: data.transmission,
          fuelType: data.fuelType,
          seats: data.seats,
          doors: data.doors,
          dailyPrice: data.dailyPrice,
          dailyPrice1to6: data.dailyPrice1to6,
          dailyPrice7plus: data.dailyPrice7plus,
          weeklyPrice: data.weeklyPrice,
          monthlyPrice: data.monthlyPrice,
          deposit: data.deposit,
          description: data.description,
          plateNumber: data.plateNumber,
          vin: data.vin,
          internalCode: data.internalCode,
          internalNotes: data.internalNotes,
          operationalStatus: data.operationalStatus,
          registrationDate: data.registrationDate,
          insuranceExpiryAt: data.insuranceExpiryAt,
          technicalInspectionAt: data.technicalInspectionAt,
          airConditioning: data.airConditioning,
          mileage: data.mileage,
          features: JSON.stringify(data.features),
          locationId: data.locationId,
          status: data.status,
          hasInsurance: data.hasInsurance,
          isExcellentCondition: data.isExcellentCondition,
          hasBabySeat: data.hasBabySeat,
          hasSecondDriver: data.hasSecondDriver,
          hasRoofBars: data.hasRoofBars,
        },
      });

      // Images are only rewritten when the payload actually carries the key:
      // a request that omits it must not silently wipe the gallery.
      if (Array.isArray(record.images)) {
        await tx.carImage.deleteMany({ where: { carId: id } });
        if (data.images.length > 0) {
          const coverIndex = coverIndexOf(data.images);
          await tx.carImage.createMany({
            data: data.images.map((image, index) => ({
              carId: id,
              url: image.url,
              alt: image.alt,
              sortOrder: index,
              isPrimary: index === coverIndex,
            })),
          });
        }
      }

      return updated;
    });

    await logActivity(auth.user, {
      action: "fleet.car.updated",
      entityType: "Car",
      entityId: car.id,
      summary: `Véhicule mis à jour : ${car.brand} ${car.model} (${car.name})${
        car.plateNumber ? ` — ${car.plateNumber}` : ""
      }`,
    });

    revalidatePublicPages();

    return NextResponse.json({ success: true, car });
  } catch (error) {
    if (prismaErrorCode(error) === "P2002") {
      const conflict = uniqueConflict(error);
      return NextResponse.json(
        { error: conflict.message, code: conflict.code },
        { status: 409 }
      );
    }
    console.error("Update car error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  const car = await prisma.car.findUnique({
    where: { id },
    select: {
      ...CAR_SELECT,
      status: true,
    },
  });
  if (!car) return notFoundError();

  // Check for linked data that would prevent hard deletion
  const [bookings, contracts, expenses, invoices] = await Promise.all([
    prisma.booking.count({ where: { carId: id } }),
    prisma.contract.count({ where: { carId: id } }),
    prisma.expense.count({ where: { carId: id } }),
    prisma.invoice.count({ where: { booking: { carId: id } } }),
  ]);

  const hasLinkedData = bookings > 0 || contracts > 0 || expenses > 0 || invoices > 0;

  // If there's linked data, always archive instead of hard delete to preserve history
  if (hasLinkedData) {
    try {
      const archived = await prisma.car.update({
        where: { id },
        data: { status: "ARCHIVED" },
      });

      await logActivity(auth.user, {
        action: "fleet.car.archived",
        entityType: "Car",
        entityId: archived.id,
        summary: `Véhicule archivé (données liées) : ${archived.brand} ${archived.model} (${archived.name})${
          archived.plateNumber ? ` — ${archived.plateNumber}` : ""
        }`,
      });

      revalidatePublicPages();

      return NextResponse.json({ 
        success: true, 
        car: archived, 
        archived: true,
        message: "Ce véhicule possède des réservations, contrats, dépenses ou factures liés. Il a été archivé pour préserver l'historique."
      });
    } catch (error) {
      console.error("Archive car error:", error);
      return NextResponse.json(
        { error: "Erreur serveur", code: "SERVER_ERROR" },
        { status: 500 }
      );
    }
  }

  // Hard delete - only for SUPER_ADMIN when no linked data
  const forbidden = requireRoles(auth.user, "SUPER_ADMIN");
  if (forbidden) return forbidden;

  try {
    await prisma.car.delete({ where: { id } });

    await logActivity(auth.user, {
      action: "fleet.car.deleted",
      entityType: "Car",
      entityId: id,
      summary: `Véhicule supprimé : ${car.brand} ${car.model} (${car.name})${
        car.plateNumber ? ` — ${car.plateNumber}` : ""
      }`,
    });

    revalidatePublicPages();

    return NextResponse.json({ success: true });
  } catch (error) {
    if (prismaErrorCode(error) === "P2003") {
      return NextResponse.json(
        {
          error: "Ce véhicule a des réservations et ne peut pas être supprimé",
          code: "CAR_HAS_BOOKINGS",
        },
        { status: 409 }
      );
    }
    console.error("Delete car error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
