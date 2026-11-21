import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { logActivity } from "@/lib/activity";

const CATEGORIES = [
  "SERVICE",
  "FUEL",
  "INSURANCE",
  "TAXES",
  "PARKING",
  "CLEANING",
  "TOWING",
  "OTHER",
];
const METHODS = ["CASH", "BANK_TRANSFER", "CARD", "CHECK", "OTHER"];

export async function POST(req: NextRequest) {
  const auth = await apiAuth("expenses");
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { error: "Corps JSON invalide", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }

  const description =
    typeof body.description === "string" ? body.description.trim().slice(0, 300) : "";
  const amount = Math.round(Number(body.amount) * 100) / 100;
  const category = typeof body.category === "string" ? body.category : "";
  const method = typeof body.paymentMethod === "string" ? body.paymentMethod : "CASH";
  const date = body.date ? new Date(String(body.date)) : new Date();
  const carId = typeof body.carId === "string" && body.carId ? body.carId : null;

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { error: "Description et montant sont obligatoires", code: "REQUIRED_FIELDS" },
      { status: 400 }
    );
  }
  if (!CATEGORIES.includes(category) || !METHODS.includes(method)) {
    return NextResponse.json(
      { error: "Catégorie ou moyen de paiement invalide", code: "INVALID_FIELDS" },
      { status: 400 }
    );
  }
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json(
      { error: "Date invalide", code: "INVALID_DATES" },
      { status: 400 }
    );
  }
  if (carId) {
    const car = await prisma.car.findUnique({ where: { id: carId }, select: { id: true } });
    if (!car) {
      return NextResponse.json(
        { error: "Véhicule introuvable", code: "CAR_NOT_FOUND" },
        { status: 404 }
      );
    }
  }

  const expense = await prisma.expense.create({
    data: {
      category,
      description,
      amount,
      date,
      carId,
      paymentMethod: method,
      supplier:
        typeof body.supplier === "string" ? body.supplier.trim().slice(0, 120) || null : null,
      notes: typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) || null : null,
      createdById: auth.user.id,
    },
  });

  await logActivity(auth.user, {
    action: "expense.created",
    entityType: "Expense",
    entityId: expense.id,
    summary: `Dépense ${description} (${amount} MAD)`,
  });

  return NextResponse.json({ success: true, expense }, { status: 201 });
}
