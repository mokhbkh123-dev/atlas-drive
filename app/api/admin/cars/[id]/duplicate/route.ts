import { NextRequest, NextResponse } from "next/server";

import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/prisma";
import { revalidatePublicPages } from "@/lib/revalidate-public";
import { apiAuth } from "@/lib/rbac";

function notFoundError() {
  return NextResponse.json(
    { error: "Véhicule introuvable", code: "NOT_FOUND" },
    { status: 404 }
  );
}

async function uniqueSlug(base: string): Promise<string> {
  const root = base || "vehicule";
  let slug = root;
  let counter = 2;
  while (await prisma.car.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${root}-${counter}`;
    counter += 1;
  }
  return slug;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;

  const { id } = await params;

  // The table sends its own locale's wording so the name is not hardcoded here.
  let nameSuffix = "(copie)";
  try {
    const body = await req.json();
    if (
      body &&
      typeof body === "object" &&
      typeof (body as { nameSuffix?: unknown }).nameSuffix === "string"
    ) {
      const value = (body as { nameSuffix: string }).nameSuffix.trim();
      if (value) nameSuffix = value.slice(0, 40);
    }
  } catch {
    // No body: keep the default suffix.
  }

  const source = await prisma.car.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!source) return notFoundError();

  try {
    const slug = await uniqueSlug(`${source.slug}-copie`);
    const cover =
      source.images.findIndex((image) => image.isPrimary) >= 0
        ? source.images.findIndex((image) => image.isPrimary)
        : 0;

    const car = await prisma.car.create({
      data: {
        slug,
        brand: source.brand,
        model: source.model,
        name: `${source.name} ${nameSuffix}`.trim(),
        year: source.year,
        category: source.category,
        transmission: source.transmission,
        fuelType: source.fuelType,
        seats: source.seats,
        doors: source.doors,
        dailyPrice: source.dailyPrice,
        weeklyPrice: source.weeklyPrice,
        monthlyPrice: source.monthlyPrice,
        deposit: source.deposit,
        description: source.description,
        airConditioning: source.airConditioning,
        mileage: source.mileage,
        features: source.features,
        locationId: source.locationId,
        // A duplicate is a different physical vehicle: plate, VIN, internal
        // code and compliance dates are left empty for the agent to fill in.
        status: "DRAFT",
        operationalStatus: "AVAILABLE",
        images:
          source.images.length > 0
            ? {
                create: source.images.map((image, index) => ({
                  url: image.url,
                  alt: image.alt,
                  sortOrder: index,
                  isPrimary: index === cover,
                })),
              }
            : undefined,
      },
    });

    await logActivity(auth.user, {
      action: "fleet.car.duplicated",
      entityType: "Car",
      entityId: car.id,
      summary: `Véhicule dupliqué depuis ${source.id} : ${car.brand} ${car.model} (${car.name})`,
    });

    revalidatePublicPages();

    return NextResponse.json({ success: true, car }, { status: 201 });
  } catch (error) {
    console.error("Duplicate car error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
