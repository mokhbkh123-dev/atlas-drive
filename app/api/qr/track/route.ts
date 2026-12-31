import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/ratelimit";
import { utcDayKey } from "@/lib/smart-qr";

export const dynamic = "force-dynamic";

/**
 * POST /api/qr/track — public visit counter for the /qr page.
 * Always answers 200: statistics must never break the visitor experience.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`qr:visit:${ip}`, 40, 60 * 60 * 1000);
  if (limit.ok) {
    try {
      await prisma.smartQrVisit.create({ data: { day: utcDayKey() } });
    } catch (error) {
      console.error("Smart QR visit tracking failed:", error);
    }
  }
  return NextResponse.json({ ok: true });
}
