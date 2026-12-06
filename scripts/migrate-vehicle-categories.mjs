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

const categoryMap = {
  Sport: "Premium",
  Supercar: "Premium",
  Luxury: "Premium",
  SUV: "SUV / 4x4",
  "4x4": "SUV / 4x4",
  Utility: "Utilitaire",
  Utilitaire: "Utilitaire",
  Van: "Utilitaire",
  Economy: "Économique",
  Budget: "Économique",
  City: "Citadine",
  Compact: "Compacte",
  Sedan: "Berline",
  Family: "Familiale",
};

const transmissionMap = {
  MANUAL: "Manuelle",
  AUTOMATIC: "Automatique",
};

const fuelMap = {
  ESSENCE: "Essence",
  DIESEL: "Diesel",
  HYBRID: "Hybride",
  ELECTRIC: "Électrique",
};

try {
  const result = await prisma.$transaction(
    Object.entries(categoryMap).map(([from, to]) =>
      prisma.car.updateMany({
        where: { category: from },
        data: { category: to },
      })
    )
  );
  const changed = result.reduce((total, item) => total + item.count, 0);
  console.log(`Vehicle categories migrated: ${changed} row(s) updated.`);

  // Fix transmission enum values (MANUAL → Manuelle, AUTOMATIC → Automatique)
  const transmissionResults = await prisma.$transaction(
    Object.entries(transmissionMap)
      .filter(([from]) => from !== "Manuelle")
      .map(([from, to]) =>
        prisma.car.updateMany({
          where: { transmission: from },
          data: { transmission: to },
        })
      )
  );
  const transmissionChanged = transmissionResults.reduce(
    (total, item) => total + item.count, 0
  );
  if (transmissionChanged > 0) {
    console.log(
      `Vehicle transmissions migrated: ${transmissionChanged} row(s) updated.`
    );
  }

  // Fix fuel enum values (ESSENCE → Essence, DIESEL → Diesel, etc.)
  const fuelResults = await prisma.$transaction(
    Object.entries(fuelMap)
      .filter(([from]) => !["Essence", "Diesel", "Hybride", "Électrique"].includes(from))
      .map(([from, to]) =>
        prisma.car.updateMany({
          where: { fuelType: from },
          data: { fuelType: to },
        })
      )
  );
  const fuelChanged = fuelResults.reduce((total, item) => total + item.count, 0);
  if (fuelChanged > 0) {
    console.log(`Vehicle fuels migrated: ${fuelChanged} row(s) updated.`);
  }
} finally {
  await prisma.$disconnect();
}
