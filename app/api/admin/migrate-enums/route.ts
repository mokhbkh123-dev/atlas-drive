import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";

/**
 * One-time migration endpoint: Fix enum values from English to French
 * MANUAL → Manuelle, AUTOMATIC → Automatique
 * ESSENCE → Essence, DIESEL → Diesel, etc.
 * 
 * Protected: only SUPER_ADMIN can trigger.
 * Run once after deployment: POST /api/admin/migrate-enums
 */

const transmissionMap = {
  "MANUAL": "Manuelle",
  "AUTOMATIC": "Automatique",
};

const fuelMap = {
  "ESSENCE": "Essence",
  "DIESEL": "Diesel",
  "HYBRID": "Hybride",
  "ELECTRIC": "Électrique",
};

export async function POST(req: NextRequest) {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;
  
  // Only SUPER_ADMIN can run migration
  if (auth.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Accès réservé au SUPER_ADMIN", code: "FORBIDDEN" },
      { status: 403 }
    );
  }

  let body: { dryRun?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    // ignore - use defaults
  }
  
  const { dryRun = false } = body;

  try {
    console.log(`[migrate-enums] Starting enum fix migration (dryRun=${dryRun})`);

    let totalFixed = 0;
    const results: string[] = [];

    // Fix transmission
    for (const [from, to] of Object.entries(transmissionMap)) {
      if (from !== to) {
        if (!dryRun) {
          const result = await prisma.car.updateMany({
            where: { transmission: from },
            data: { transmission: to },
          });
          if (result.count > 0) {
            console.log(`  ✅ Transmission: ${from} → ${to} (${result.count} rows)`);
            results.push(`Transmission: ${from} → ${to} (${result.count} rows)`);
            totalFixed += result.count;
          }
        } else {
          const count = await prisma.car.count({ where: { transmission: from } });
          if (count > 0) {
            results.push(`[DRY RUN] Transmission: ${from} → ${to} (${count} rows would be fixed)`);
          }
        }
      }
    }

    // Fix fuelType
    for (const [from, to] of Object.entries(fuelMap)) {
      if (from !== to) {
        if (!dryRun) {
          const result = await prisma.car.updateMany({
            where: { fuelType: from },
            data: { fuelType: to },
          });
          if (result.count > 0) {
            console.log(`  ✅ FuelType: ${from} → ${to} (${result.count} rows)`);
            results.push(`FuelType: ${from} → ${to} (${result.count} rows)`);
            totalFixed += result.count;
          }
        } else {
          const count = await prisma.car.count({ where: { fuelType: from } });
          if (count > 0) {
            results.push(`[DRY RUN] FuelType: ${from} → ${to} (${count} rows would be fixed)`);
          }
        }
      }
    }

    // Verify all cars now have valid values
    const cars = await prisma.car.findMany({
      select: { id: true, slug: true, transmission: true, fuelType: true },
    });

    const validTransmissions = ["Manuelle", "Automatique"];
    const validFuels = ["Essence", "Diesel", "Hybride", "Électrique"];

    let issues = 0;
    for (const car of cars) {
      if (!validTransmissions.includes(car.transmission)) {
        results.push(`❌ ${car.slug}: Invalid transmission "${car.transmission}"`);
        issues++;
      }
      if (!validFuels.includes(car.fuelType)) {
        results.push(`❌ ${car.slug}: Invalid fuelType "${car.fuelType}"`);
        issues++;
      }
    }

    if (issues === 0) {
      results.push("✅ All cars have valid enum values");
    } else {
      results.push(`⚠️ ${issues} issue(s) found`);
    }

    return NextResponse.json({
      success: true,
      dryRun,
      totalFixed,
      issues,
      results,
    });
  } catch (error) {
    console.error("[migrate-enums] Fatal error:", error);
    return NextResponse.json(
      { error: "Erreur serveur", code: "SERVER_ERROR", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;
  
  if (auth.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Accès réservé au SUPER_ADMIN", code: "FORBIDDEN" },
      { status: 403 }
    );
  }

  // Check current state
  const cars = await prisma.car.findMany({
    select: { id: true, slug: true, transmission: true, fuelType: true },
  });

  const transmissionCounts: Record<string, number> = {};
  const fuelCounts: Record<string, number> = {};

  for (const car of cars) {
    transmissionCounts[car.transmission] = (transmissionCounts[car.transmission] || 0) + 1;
    fuelCounts[car.fuelType] = (fuelCounts[car.fuelType] || 0) + 1;
  }

  return NextResponse.json({
    total: cars.length,
    transmissions: transmissionCounts,
    fuels: fuelCounts,
    needsMigration: Object.keys(transmissionCounts).some(k => !["Manuelle", "Automatique"].includes(k)) ||
                     Object.keys(fuelCounts).some(k => !["Essence", "Diesel", "Hybride", "Électrique"].includes(k)),
  });
}