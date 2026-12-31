import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { normalizeNumber, sendWhatsAppTemplate } from "@/lib/whatsapp";

/** GET /api/admin/notifications/settings — read notification settings. */
export async function GET(req: NextRequest) {
  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  try {
    const row = await prisma.notificationSettings.findUnique({ where: { id: 1 } });
    if (!row) {
      return NextResponse.json({
        whatsappRecipient: "",
        enableDeparture: true,
        enableReturn: true,
        enableAdmin: true,
        reminderDelay: 24,
      });
    }
    return NextResponse.json({
      whatsappRecipient: row.whatsappRecipient ?? "",
      enableDeparture: row.enableDeparture ?? true,
      enableReturn: row.enableReturn ?? true,
      enableAdmin: row.enableAdmin ?? true,
      reminderDelay: row.reminderDelay ?? 24,
    });
  } catch (error) {
    console.error("Notification settings read error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

/** PATCH /api/admin/notifications/settings — save notification settings. */
export async function PATCH(req: NextRequest) {
  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  let body: {
    whatsappRecipient?: string;
    enableDeparture?: boolean;
    enableReturn?: boolean;
    enableAdmin?: boolean;
    reminderDelay?: number;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Corps JSON invalide", code: "INVALID_INPUT" }, { status: 400 });
  }

  try {
    const data: {
      whatsappRecipient?: string;
      enableDeparture?: boolean;
      enableReturn?: boolean;
      enableAdmin?: boolean;
      reminderDelay?: number;
    } = {
      whatsappRecipient: body.whatsappRecipient,
      enableDeparture: body.enableDeparture ?? true,
      enableReturn: body.enableReturn ?? true,
      enableAdmin: body.enableAdmin ?? true,
      reminderDelay: body.reminderDelay ?? 24,
    };

    await prisma.notificationSettings.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        whatsappRecipient: data.whatsappRecipient ?? "",
        enableDeparture: data.enableDeparture ?? true,
        enableReturn: data.enableReturn ?? true,
        enableAdmin: data.enableAdmin ?? true,
        reminderDelay: data.reminderDelay ?? 24,
        updatedAt: new Date(),
      },
      update: {
        whatsappRecipient: data.whatsappRecipient,
        enableDeparture: data.enableDeparture,
        enableReturn: data.enableReturn,
        enableAdmin: data.enableAdmin,
        reminderDelay: data.reminderDelay,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification settings save error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}

/** POST /api/admin/notifications/test — send a test WhatsApp message. */
export async function POST(req: NextRequest) {
  const auth = await apiAuth("notifications");
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { phone, message } = body as { phone?: string; message?: string };

    if (!phone || !message) {
      return NextResponse.json(
        { error: "Numéro et message requis", code: "MISSING_FIELDS" },
        { status: 400 }
      );
    }

    // Send the test message via Meta WhatsApp Business Cloud API using the departure template.
    const templateName = process.env.WHATSAPP_TEMPLATE_DEPARTURE || "numbercars_departure";
    const wamid = await sendWhatsAppTemplate(
      normalizeNumber(phone),
      templateName,
      "fr",
      [
        "Test",
        "NumberCars Test",
        "—",
        new Date().toLocaleString("fr-FR", {
          timeZone: "Africa/Casablanca",
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }),
        new Date().toLocaleTimeString("fr-FR", {
          timeZone: "Africa/Casablanca",
          hour: "2-digit",
          minute: "2-digit",
        }),
        "Test",
      ]
    );

    if (wamid) {
      return NextResponse.json(
        { success: true, wamid, message: "Message de test envoyé via WhatsApp Business" },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { error: "Échec de l'envoi via WhatsApp Business", code: "WHATSAPP_SEND_FAILED" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Test WhatsApp message error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}