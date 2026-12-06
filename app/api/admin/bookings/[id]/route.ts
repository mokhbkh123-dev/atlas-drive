import { NextRequest, NextResponse } from "next/server";
import type { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { revalidatePublicPages } from "@/lib/revalidate-public";
import { apiAuth } from "@/lib/rbac";
import { findPeriodConflict, RESERVED_BOOKING_STATUSES } from "@/lib/booking-availability";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("reservations");
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const status = body?.status;
    const cancellationReason = body?.cancellationReason;

    const validStatuses = ["PENDING", "CONFIRMED", "READY_FOR_PICKUP", "REJECTED", "CANCELLED", "IN_PROGRESS", "COMPLETED"];
    if (!validStatuses.includes(status) || (cancellationReason != null && typeof cancellationReason !== "string")) {
      return NextResponse.json(
        { error: "Statut invalide", code: "INVALID_STATUS" },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (!booking) return null;

      const reservesVehicle = RESERVED_BOOKING_STATUSES.includes(status as BookingStatus);
      const updateData: Prisma.BookingUncheckedUpdateInput = { status: status as BookingStatus };
      if (reservesVehicle && !booking.confirmedById) {
        updateData.confirmedById = auth.user.id;
      }
      if (status === "IN_PROGRESS" && !booking.pickedUpAt) {
        updateData.pickedUpAt = new Date();
      }
      if (status === "COMPLETED" && !booking.returnedAt) {
        updateData.returnedAt = new Date();
      }
      if (status === "CANCELLED") {
        updateData.cancelledAt = new Date();
        if (cancellationReason) updateData.cancellationReason = cancellationReason.trim();
      }

      if (reservesVehicle) {
        await tx.car.update({ where: { id: booking.carId }, data: { updatedAt: new Date() } });
        const conflict = await findPeriodConflict(tx, {
          carId: booking.carId,
          pickupAt: booking.pickupAt,
          returnAt: booking.returnAt,
          bookingStatuses: RESERVED_BOOKING_STATUSES,
          ignoreBookingId: booking.id,
        });

        if (conflict) throw new Error(conflict);
      }

      return tx.booking.update({ where: { id }, data: updateData });
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Réservation introuvable", code: "BOOKING_NOT_FOUND" },
        { status: 404 }
      );
    }

    revalidatePublicPages();
    return NextResponse.json({ success: true, booking: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "BOOKING_CONFLICT") {
      return NextResponse.json(
        { error: "Conflit de réservation - ce véhicule est déjà réservé sur cette période", code: "BOOKING_CONFLICT" },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === "MAINTENANCE_CONFLICT") {
      return NextResponse.json(
        { error: "Ce véhicule est en maintenance sur cette période", code: "MAINTENANCE_CONFLICT" },
        { status: 400 }
      );
    }
    if (error instanceof Error && error.message === "CAR_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Véhicule indisponible (réservé, en maintenance ou bloqué)", code: "VEHICLE_UNAVAILABLE" },
        { status: 400 }
      );
    }
    console.error("Update booking error:", error);
    return NextResponse.json({ error: "Erreur serveur", code: "SERVER_ERROR" }, { status: 500 });
  }
}
