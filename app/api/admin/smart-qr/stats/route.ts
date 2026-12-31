import { NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import { getSmartQrStats } from "@/lib/smart-qr";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await apiAuth("smartQr");
  if (!auth.ok) return auth.response;

  try {
    const stats = await getSmartQrStats();
    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Smart QR stats error:", error);
    return NextResponse.json({ error: "Erreur serveur", code: "SERVER_ERROR" }, { status: 500 });
  }
}
