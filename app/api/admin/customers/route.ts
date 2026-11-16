import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Every rejection carries a `code` so the admin renders the message in the
 * visitor's language instead of this server-side French sentence.
 */
function fail(code: string, message: string) {
  return NextResponse.json({ success: false, code, error: message }, { status: 400 });
}

/** Staff-facing directory; used by the customer list and the create form. */
export async function GET(req: NextRequest) {
  const auth = await apiAuth("customers");
  if (!auth.ok) return auth.response;

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { phone: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ success: true, customers });
}

export async function POST(req: NextRequest) {
  const auth = await apiAuth("customers");
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const name = clean(body.name);
    const phone = clean(body.phone);
    const email = clean(body.email).toLowerCase();
    const licenseNumber = clean(body.licenseNumber);
    const notes = clean(body.notes);

    if (!name || !phone) {
      return fail("REQUIRED_FIELDS", "Le nom et le téléphone sont obligatoires");
    }
    if (name.length > 120) {
      return fail("FIELD_TOO_LONG", "Le nom ne peut pas dépasser 120 caractères");
    }
    if (phone.replace(/\D/g, "").length < 6) {
      return fail("INVALID_PHONE", "Numéro de téléphone invalide");
    }
    if (email && !EMAIL_RE.test(email)) {
      return fail("INVALID_EMAIL", "Adresse email invalide");
    }
    if (licenseNumber.length > 50) {
      return fail(
        "FIELD_TOO_LONG",
        "Le numéro de permis est trop long"
      );
    }
    if (notes.length > 2000) {
      return fail(
        "FIELD_TOO_LONG",
        "Les notes ne peuvent pas dépasser 2000 caractères"
      );
    }

    // A phone number identifies a customer in this CRM; avoid duplicate files.
    const existing = await prisma.customer.findFirst({
      where: { phone, archivedAt: null },
      select: { id: true, name: true },
    });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          code: "CUSTOMER_EXISTS",
          error: `Un client avec ce téléphone existe déjà : ${existing.name}`,
          existingName: existing.name,
          customerId: existing.id,
        },
        { status: 409 }
      );
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        email: email || null,
        licenseNumber: licenseNumber || null,
        notes: notes || null,
      },
    });

    await logActivity(auth.user, {
      action: "customer.created",
      entityType: "Customer",
      entityId: customer.id,
      summary: `Client créé : ${customer.name} (${customer.phone})`,
      after: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        licenseNumber: customer.licenseNumber,
      },
    });

    return NextResponse.json({ success: true, customer }, { status: 201 });
  } catch (error) {
    console.error("Create customer error:", error);
    return NextResponse.json(
      {
        success: false,
        code: "SERVER_ERROR",
        error: error instanceof Error ? error.message : "Erreur serveur",
      },
      { status: 500 }
    );
  }
}
