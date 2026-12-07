// Read-only probe: report whether the MAD->EUR migration marker is set and
// sample the current car price magnitudes. Prints business data only (no PII).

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

const MARKER_KEY = "currency_reference_eur_db_v1";

try {
  const marker = await prisma.siteSetting.findUnique({ where: { key: MARKER_KEY } });
  console.log("marker:", marker ? `PRESENT (${marker.value})` : "ABSENT");

  const [carCount, sample] = await Promise.all([
    prisma.car.count(),
    prisma.car.findMany({
      take: 5,
      select: {
        name: true,
        dailyPrice: true,
        dailyPrice1to6: true,
        dailyPrice7plus: true,
        weeklyPrice: true,
        deposit: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);
  console.log("cars:", carCount);
  for (const c of sample) {
    const num = (v) => (v == null ? null : Number(v));
    console.log(
      `${c.name} -> daily=${num(c.dailyPrice)} 1to6=${num(c.dailyPrice1to6)} 7plus=${num(c.dailyPrice7plus)} weekly=${num(c.weeklyPrice)} deposit=${num(c.deposit)}`,
    );
  }
} finally {
  await prisma.$disconnect();
}
