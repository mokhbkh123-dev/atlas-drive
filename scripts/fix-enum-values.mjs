#!/usr/bin/env node
/**
 * Fix migration: Update enum values from English to French
 * MANUAL → Manuelle
 * AUTOMATIC → Automatique
 * ESSENCE → Essence
 * DIESEL → Diesel
 * HYBRID → Hybride
 * ELECTRIC → Électrique
 */

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const adapter =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")
    ? new PrismaPg(new Pool({ connectionString: dbUrl }))
    : new PrismaBetterSqlite3({ url: dbUrl });

const prisma = new PrismaClient({ adapter });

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

const operationalStatusMap = {
  "AVAILABLE": "AVAILABLE",  // Already correct
  "RENTED": "RENTED",
  "MAINTENANCE": "MAINTENANCE",
  "UNAVAILABLE": "UNAVAILABLE",
};

async function main() {
  console.log("🔧 Fixing enum values in database...");
  
  // Fix transmission
  for (const [from, to] of Object.entries(transmissionMap)) {
    if (from !== to) {
      const result = await prisma.car.updateMany({
        where: { transmission: from },
        data: { transmission: to },
      });
      if (result.count > 0) {
        console.log(`  ✅ Transmission: ${from} → ${to} (${result.count} rows)`);
      }
    }
  }
  
  // Fix fuelType
  for (const [from, to] of Object.entries(fuelMap)) {
    if (from !== to) {
      const result = await prisma.car.updateMany({
        where: { fuelType: from },
        data: { fuelType: to },
      });
      if (result.count > 0) {
        console.log(`  ✅ FuelType: ${from} → ${to} (${result.count} rows)`);
      }
    }
  }
  
  // Fix operationalStatus (just in case)
  for (const [from, to] of Object.entries(operationalStatusMap)) {
    if (from !== to) {
      const result = await prisma.car.updateMany({
        where: { operationalStatus: from },
        data: { operationalStatus: to },
      });
      if (result.count > 0) {
        console.log(`  ✅ OperationalStatus: ${from} → ${to} (${result.count} rows)`);
      }
    }
  }
  
  // Verify all cars now have valid values
  const cars = await prisma.car.findMany({
    select: { id: true, slug: true, transmission: true, fuelType: true, operationalStatus: true },
  });
  
  const validTransmissions = ["Manuelle", "Automatique"];
  const validFuels = ["Essence", "Diesel", "Hybride", "Électrique"];
  const validOps = ["AVAILABLE", "RENTED", "MAINTENANCE", "UNAVAILABLE"];
  
  console.log("\n📋 Verification:");
  let issues = 0;
  for (const car of cars) {
    if (!validTransmissions.includes(car.transmission)) {
      console.log(`  ❌ ${car.slug}: Invalid transmission "${car.transmission}"`);
      issues++;
    }
    if (!validFuels.includes(car.fuelType)) {
      console.log(`  ❌ ${car.slug}: Invalid fuelType "${car.fuelType}"`);
      issues++;
    }
    if (!validOps.includes(car.operationalStatus)) {
      console.log(`  ❌ ${car.slug}: Invalid operationalStatus "${car.operationalStatus}"`);
      issues++;
    }
  }
  
  if (issues === 0) {
    console.log("  ✅ All cars have valid enum values");
  } else {
    console.log(`  ⚠️ ${issues} issue(s) found`);
  }
  
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error("Fatal error:", err);
  await prisma.$disconnect();
  process.exit(1);
});