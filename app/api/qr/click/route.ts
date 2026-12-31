import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/ratelimit";
import { utcDayKey } from "@/lib/smart-qr";
import { SMART_QR_BUTTONS } from "@/lib/smart-qr-types";

export const dynamic = "force-dynamic";

/**
 * POST /api/qr/click { button } — public per-button click counter.
 * Always answers 200 so a counters hiccup can never block navigation.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(`qr:click:${ip}`, 120, 60 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ ok: true });

  let button: unknown = null;
  try {
    button = ((await req.json()) as { button?: unknown }).button;
  } catch {
    button = null;
  }
  if (typeof button !== "string" || !SMART_QR_BUTTONS.includes(button as never)) {
    return NextResponse.json({ ok: false, code: "INVALID_BUTTON" }, { status: 400 });
  }

  try {
    await prisma.smartQrClick.create({ data: { button, day: utcDayKey() } });
  } catch (error) {
    console.error("Smart QR click tracking failed:", error);
  }
  return NextResponse.json({ ok: true });
}
