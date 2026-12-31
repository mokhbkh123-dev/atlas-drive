import { NextRequest, NextResponse } from "next/server";

import { apiAuth } from "@/lib/rbac";
import { getSmartQrConfig, publicQrUrl, qrPdf, qrPng, qrSvg } from "@/lib/smart-qr";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/smart-qr/qr?format=png|svg|pdf
 * Downloads of the permanent QR code (encodes /qr only — the print stays
 * valid after any change published in the editor).
 */
export async function GET(req: NextRequest) {
  const auth = await apiAuth("smartQr");
  if (!auth.ok) return auth.response;

  const format = req.nextUrl.searchParams.get("format") || "png";
  const url = await publicQrUrl();

  try {
    if (format === "svg") {
      const svg = await qrSvg(url);
      return new NextResponse(svg, {
        headers: {
          "Content-Type": "image/svg+xml",
          "Content-Disposition": 'attachment; filename="numbercars-qr.svg"',
          "Cache-Control": "no-store",
        },
      });
    }

    if (format === "pdf") {
      const config = await getSmartQrConfig();
      const pdf = await qrPdf(url, config.brandName);
      return new NextResponse(new Uint8Array(pdf), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="numbercars-qr.pdf"',
          "Cache-Control": "no-store",
        },
      });
    }

    const png = await qrPng(url);
    return new NextResponse(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="numbercars-qr.png"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Smart QR generation error:", error);
    return NextResponse.json({ error: "Erreur serveur", code: "SERVER_ERROR" }, { status: 500 });
  }
}
