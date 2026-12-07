// One-time data migration: MAD -> EUR (fixed 10,8).
//
// The app now stores every monetary amount in EUR. Historic rows were entered
// in MAD, so they are divided by the fixed rate (see MAD_PER_EUR in
// lib/currency.ts) exactly once. The conversion is marker-guarded through a
// SiteSetting so the script is safe to run on every deploy (idempotent).
//
// Works on both PostgreSQL (production) and SQLite (local dev).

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

// Single source of truth: the same rate the live display uses (lib/currency.ts).
const MAD_PER_EUR = 10.8;
const MARKER_KEY = "currency_reference_eur_db_v1";

function toEur(value) {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return null;
  return Math.round((num / MAD_PER_EUR) * 100) / 100;
}

try {
  const marker = await prisma.siteSetting.findUnique({ where: { key: MARKER_KEY } });
  if (marker) {
    console.log(`EUR currency migration already recorded (${MARKER_KEY}); skipping.`);
  } else {
    const [cars, bookings, payments, invoices, contracts, maintenances, expenses, promotions] =
      await Promise.all([
        prisma.car.findMany({
          select: {
            id: true,
            dailyPrice: true,
            dailyPrice1to6: true,
            dailyPrice7plus: true,
            weeklyPrice: true,
            monthlyPrice: true,
            deposit: true,
          },
        }),
        prisma.booking.findMany({
          select: {
            id: true,
            dailyPriceSnapshot: true,
            extrasTotal: true,
            discount: true,
            deposit: true,
            totalPrice: true,
          },
        }),
        prisma.payment.findMany({ select: { id: true, amount: true } }),
        prisma.invoice.findMany({
          select: {
            id: true,
            subtotal: true,
            discount: true,
            taxAmount: true,
            total: true,
            items: true,
          },
        }),
        prisma.contract.findMany({
          select: { id: true, dailyRate: true, total: true, deposit: true },
        }),
        prisma.maintenance.findMany({ select: { id: true, cost: true } }),
        prisma.expense.findMany({ select: { id: true, amount: true } }),
        prisma.promotion.findMany({ select: { id: true, type: true, value: true } }),
      ]);

    const carFields = [
      "dailyPrice",
      "dailyPrice1to6",
      "dailyPrice7plus",
      "weeklyPrice",
      "monthlyPrice",
      "deposit",
    ];
    const bookingFields = [
      "dailyPriceSnapshot",
      "extrasTotal",
      "discount",
      "deposit",
      "totalPrice",
    ];
    const invoiceFields = ["subtotal", "discount", "taxAmount", "total"];
    const contractFields = ["dailyRate", "total", "deposit"];

    // Everything — conversions plus the marker — runs in one transaction so a
    // mid-run failure rolls back cleanly and the migration never half-applies.
    // A long timeout keeps a large dataset inside a single atomic unit of work.
    let changed = 0;

    await prisma.$transaction(
      async (tx) => {
      for (const car of cars) {
        const data = {};
        for (const field of carFields) {
          const value = toEur(car[field]);
          if (value !== null) data[field] = value;
        }
        if (Object.keys(data).length > 0) {
          await tx.car.update({ where: { id: car.id }, data });
          changed += 1;
        }
      }

      for (const booking of bookings) {
        const data = {};
        for (const field of bookingFields) {
          const value = toEur(booking[field]);
          if (value !== null) data[field] = value;
        }
        if (Object.keys(data).length > 0) {
          await tx.booking.update({ where: { id: booking.id }, data });
          changed += 1;
        }
      }

      for (const payment of payments) {
        const value = toEur(payment.amount);
        if (value !== null) {
          await tx.payment.update({ where: { id: payment.id }, data: { amount: value } });
          changed += 1;
        }
      }

      for (const invoice of invoices) {
        const data = {};
        for (const field of invoiceFields) {
          const value = toEur(invoice[field]);
          if (value !== null) data[field] = value;
        }
        if (invoice.items) {
          try {
            const items = JSON.parse(invoice.items);
            let touched = false;
            for (const item of items) {
              const unit = toEur(item.unit);
              const amount = toEur(item.amount);
              if (unit !== null) {
                item.unit = unit;
                touched = true;
              }
              if (amount !== null) {
                item.amount = amount;
                touched = true;
              }
            }
            if (touched) {
              data.items = JSON.stringify(items);
            }
          } catch {
            // Leave malformed line items untouched rather than aborting the run.
          }
        }
        if (Object.keys(data).length > 0) {
          await tx.invoice.update({ where: { id: invoice.id }, data });
          changed += 1;
        }
      }

      for (const contract of contracts) {
        const data = {};
        for (const field of contractFields) {
          const value = toEur(contract[field]);
          if (value !== null) data[field] = value;
        }
        if (Object.keys(data).length > 0) {
          await tx.contract.update({ where: { id: contract.id }, data });
          changed += 1;
        }
      }

      for (const maintenance of maintenances) {
        const value = toEur(maintenance.cost);
        if (value !== null) {
          await tx.maintenance.update({ where: { id: maintenance.id }, data: { cost: value } });
          changed += 1;
        }
      }

      for (const expense of expenses) {
        const value = toEur(expense.amount);
        if (value !== null) {
          await tx.expense.update({ where: { id: expense.id }, data: { amount: value } });
          changed += 1;
        }
      }

      for (const promotion of promotions) {
        // FIXED promotions hold a monetary amount; PERCENT ones must stay as-is.
        if (promotion.type !== "FIXED") continue;
        const value = toEur(promotion.value);
        if (value !== null) {
          await tx.promotion.update({ where: { id: promotion.id }, data: { value } });
          changed += 1;
        }
      }

      await tx.siteSetting.upsert({
        where: { key: MARKER_KEY },
        create: {
          key: MARKER_KEY,
          value: JSON.stringify({
            currency: "EUR",
            rate: MAD_PER_EUR,
            migratedAt: new Date().toISOString(),
          }),
        },
        update: {
          value: JSON.stringify({
            currency: "EUR",
            rate: MAD_PER_EUR,
            migratedAt: new Date().toISOString(),
          }),
        },
      });
    },
    { timeout: 120000, maxWait: 10000 }
  );

  console.log(
    `EUR currency migration complete: ${changed} row(s) converted (rate 1 MAD = 1/${MAD_PER_EUR} EUR).`
  );
  }
} finally {
  await prisma.$disconnect();
}
