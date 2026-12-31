import { NextRequest, NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import { getSmartQrConfig, publicQrUrl, saveSmartQrConfig, validateConfig } from "@/lib/smart-qr";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await apiAuth("smartQr");
  if (!auth.ok) return auth.response;

  const config = await getSmartQrConfig();
  return NextResponse.json({ config, publicUrl: await publicQrUrl() });
}

/** PATCH /api/admin/smart-qr { config } — save and publish in one step. */
export async function PATCH(req: NextRequest) {
  const auth = await apiAuth("smartQr");
  if (!auth.ok) return auth.response;

  let body: { config?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide", code: "INVALID_INPUT" }, { status: 400 });
  }

  const result = await validateConfig(body?.config);
  if (!result.ok) {
    return NextResponse.json({ error: result.error, code: result.code }, { status: 400 });
  }

  try {
    const config = await saveSmartQrConfig(result.config);
    return NextResponse.json({ success: true, config, publicUrl: await publicQrUrl() });
  } catch (error) {
    console.error("Save Smart QR config error:", error);
    return NextResponse.json({ error: "Erreur serveur", code: "SERVER_ERROR" }, { status: 500 });
  }
}
