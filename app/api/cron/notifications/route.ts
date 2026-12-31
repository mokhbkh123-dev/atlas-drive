import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notifications";
import { sendWhatsAppTemplate, getWhatsAppMessageStatus, normalizeNumber } from "@/lib/whatsapp";

/**
 * GET /api/cron/notifications — Vercel Cron endpoint (hourly).
 * POST /api/cron/notifications — manual test (admin only).
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  // Cron authentication: Vercel adds Authorization: Bearer <CRON_SECRET> if env var is set.
  const authHeader = req.headers.get("authorization") ?? "";
  const expectedSecret = process.env.CRON_SECRET;
  if (expectedSecret) {
    const token = authHeader?.replace(/^Bearer\s+/i, "");
    if (token !== expectedSecret) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }
  }

  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  return runCronLogic();
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Manual test endpoint — protected by the same auth as admin notifications.
  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  return runCronLogic();
}

async function runCronLogic(): Promise<NextResponse> {
  try {
    const settings = await prisma.notificationSettings.findUnique({
      where: { id: 1 },
    });
    if (!settings) {
      return NextResponse.json(
        { success: true, message: "No notification settings configured" },
        { status: 200 }
      );
    }

    const {
      whatsappRecipient,
      enableDeparture,
      enableReturn,
      enableAdmin,
      reminderDelay,
    } = settings;

    const now = new Date();
    const windowEnd = new Date(now.getTime() + reminderDelay * 60 * 60 * 1000);

    let sentCount = 0;
    const results: { bookingId: string; kind: string; status: string; wamid?: string; error?: string }[] = [];

    // Helper to format date/time in Africa/Casablanca
    const fmtDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Africa/Casablanca",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
    const fmtDay = (d: Date) => new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Casablanca",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);

    // Departure reminders
    if (enableDeparture) {
      const pickups = await prisma.booking.findMany({
        where: {
          status: { in: ["CONFIRMED", "READY_FOR_PICKUP"] },
          pickedUpAt: null,
          pickupAt: { gte: now, lte: windowEnd },
        },
        select: {
          id: true,
          publicRef: true,
          car: { select: { name: true } },
          customerName: true,
          plateNumber: true,
          pickupAt: true,
          pickupLocation: true,
        },
      });
      for (const b of pickups) {
        const eventDay = fmtDay(b.pickupAt);
        const dedupeKey = `watu_pickup:${b.id}:${eventDay}`;
        const existing = await prisma.whatsAppReminder.findUnique({
          where: { dedupeKey },
          select: { id: true },
        });
        if (existing) continue;

        const params = [
          b.customerName,
          b.car.name,
          b.plateNumber || "—",
          fmtDate(b.pickupAt),
          fmtDate(b.pickupAt),
          b.pickupLocation,
        ];
        const templateName = process.env.WHATSAPP_TEMPLATE_DEPARTURE || "numbercars_departure";
        let wamid: string | null = null;
        let status: string = "SENT";
        let errorMsg: string | null = null;
        if (whatsappRecipient) {
          const to = normalizeNumber(whatsappRecipient);
          try {
            wamid = await sendWhatsAppTemplate(to, templateName, "fr", params);
            sentCount++;
          } catch (e) {
            console.error(`Failed to send departure WhatsApp for ${b.publicRef}:`, e);
            status = "FAILED";
            errorMsg = e instanceof Error ? e.message : "Unknown error";
          }
        } else {
          status = "SKIPPED";
        }
        await prisma.whatsAppReminder.create({
          data: { bookingId: b.id, kind: "departure", eventDay, recipient: whatsappRecipient || "", status, wamid, error: errorMsg, sentAt: new Date() },
        });
        results.push({ bookingId: b.id, kind: "departure", status, wamid, error: errorMsg });
        if (enableAdmin) {
          await notify({ type: "pickup_today", params: { ref: b.publicRef }, link: `/admin/bookings/${b.id}`, dedupeKey });
        }
      }
    }

    // Return reminders
    if (enableReturn) {
      const returns = await prisma.booking.findMany({
        where: {
          status: "IN_PROGRESS",
          returnedAt: null,
          returnAt: { gte: now, lte: windowEnd },
        },
        select: {
          id: true,
          publicRef: true,
          car: { select: { name: true } },
          customerName: true,
          plateNumber: true,
          returnAt: true,
          returnLocation: true,
        },
      });
      for (const b of returns) {
        const eventDay = fmtDay(b.returnAt);
        const dedupeKey = `watu_return:${b.id}:${eventDay}`;
        const existing = await prisma.whatsAppReminder.findUnique({
          where: { dedupeKey },
          select: { id: true },
        });
        if (existing) continue;

        const params = [
          b.customerName,
          b.car.name,
          b.plateNumber || "—",
          fmtDate(b.returnAt),
          fmtDate(b.returnAt),
          b.returnLocation,
        ];
        const templateName = process.env.WHATSAPP_TEMPLATE_RETURN || "numbercars_return";
        let wamid: string | null = null;
        let status: string = "SENT";
        let errorMsg: string | null = null;
        if (whatsappRecipient) {
          const to = normalizeNumber(whatsappRecipient);
          try {
            wamid = await sendWhatsAppTemplate(to, templateName, "fr", params);
            sentCount++;
          } catch (e) {
            console.error(`Failed to send return WhatsApp for ${b.publicRef}:`, e);
            status = "FAILED";
            errorMsg = e instanceof Error ? e.message : "Unknown error";
          }
        } else {
          status = "SKIPPED";
        }
        await prisma.whatsAppReminder.create({
          data: { bookingId: b.id, kind: "return", eventDay, recipient: whatsappRecipient || "", status, wamid, error: errorMsg, sentAt: new Date() },
        });
        results.push({ bookingId: b.id, kind: "return", status, wamid, error: errorMsg });
        if (enableAdmin) {
          await notify({ type: "return_today", params: { ref: b.publicRef }, link: `/admin/bookings/${b.id}`, dedupeKey });
        }
      }
    }

    return NextResponse.json({
      success: true,
      whatsappSent: sentCount,
      windowHours: reminderDelay,
      results,
    });
  } catch (error) {
    console.error("Cron error:", error);
    return NextResponse.json(
      { error: "Server error", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}