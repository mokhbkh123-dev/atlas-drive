import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";

/**
 * GET /api/admin/notifications/whatsapp-history?limit=50
 * Returns recent WhatsApp reminder logs (departure/return alerts sent via WhatsApp Business).
 * Requires admin authentication for "notifications" module.
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  // Optional: allow read-only for authorized users (the apiAuth already enforces this).

  try {
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") || "50");
    const skip = Number(url.searchParams.get("skip") || "0");

    const reminders = await prisma.whatsAppReminder.findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(limit, 100),
      skip,
      select: {
        id: true,
        bookingId: true,
        kind: true,
        eventDay: true,
        recipient: true,
        status: true,
        wamid: true,
        error: true,
        sentAt: true,
        createdAt: true,
      },
    });

    const total = await prisma.whatsAppReminder.count();

    return NextResponse.json({
      reminders,
      total,
      limit,
      skip,
    });
  } catch (error) {
    console.error("Failed to fetch WhatsApp reminder history:", error);
    return NextResponse.json(
      { error: "Server error", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}