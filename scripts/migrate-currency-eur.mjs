import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import nextEnv from "@next/env";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const APPLY = process.argv.includes("--apply");
const MARKER_KEY = "currency_reference_eur_v1";
const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" }),
});

function dayOf(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid monetary record date");
  return date.toISOString().slice(0, 10);
}

function roundEur(value, madPerEur) {
  const scaled = (Number(value) * 100) / madPerEur;
  const cents = Math.sign(scaled) * Math.round(Math.abs(scaled) + Number.EPSILON);
  return (cents / 100).toFixed(2);
}

const rateCache = new Map();

async function madPerEurOn(day) {
  if (rateCache.has(day)) return rateCache.get(day);
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(`${day}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() - offset);
    const queryDay = date.toISOString().slice(0, 10);
    const response = await fetch(
      `https://api.frankfurter.dev/v2/providers/bam/rates?base=eur&quotes=mad&date=${queryDay}`,
      { cache: "no-store", signal: AbortSignal.timeout(10000) }
    );
    if (!response.ok) continue;
    const payload = await response.json();
    const rate = Array.isArray(payload)
      ? payload.find((entry) => entry?.base === "EUR" && entry?.quote === "MAD" && Number(entry.rate) > 0)
      : null;
    if (rate) {
      const result = { madPerEur: Number(rate.rate), rateDate: rate.date, requestedDate: day };
      rateCache.set(day, result);
      return result;
    }
  }
  throw new Error(`No Bank Al-Maghrib rate found for ${day}`);
}

function databasePath() {
  const url = process.env.DATABASE_URL || "file:./dev.db";
  if (!url.startsWith("file:")) throw new Error("Currency migration requires a local SQLite database");
  return path.resolve(decodeURIComponent(url.slice(5)));
}

function writeReport(name, report) {
  const directory = path.join(process.cwd(), "_scratch");
  fs.mkdirSync(directory, { recursive: true });
  const file = path.join(directory, name);
  fs.writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
  return file;
}

try {
  const marker = await prisma.siteSetting.findUnique({ where: { key: MARKER_KEY } });
  if (marker) {
    console.log(`Currency migration already recorded: ${marker.value}`);
  } else {
    const [cars, bookings, payments, invoices, contracts, maintenances, expenses, promotions, documents] =
      await Promise.all([
        prisma.car.findMany({ select: { id: true, dailyPrice: true, weeklyPrice: true, monthlyPrice: true, deposit: true } }),
        prisma.booking.findMany({ select: { id: true, dailyPriceSnapshot: true, extrasTotal: true, discount: true, deposit: true, totalPrice: true, createdAt: true } }),
        prisma.payment.findMany({ select: { id: true, bookingId: true, amount: true, paidAt: true } }),
        prisma.invoice.findMany({ select: { id: true, bookingId: true, subtotal: true, discount: true, taxAmount: true, total: true, issuedAt: true, items: true } }),
        prisma.contract.findMany({ select: { id: true, dailyRate: true, total: true, deposit: true, createdAt: true, signingStatus: true } }),
        prisma.maintenance.findMany({ select: { id: true, cost: true, startAt: true } }),
        prisma.expense.findMany({ select: { id: true, amount: true, date: true } }),
        prisma.promotion.findMany({ select: { id: true, type: true, value: true } }),
        prisma.contractDocument.findMany({ select: { id: true, kind: true, hash: true, bytes: true } }),
      ]);

    const today = new Date().toISOString().slice(0, 10);
    const dates = new Set([today]);
    for (const row of bookings) dates.add(dayOf(row.createdAt));
    for (const row of contracts) dates.add(dayOf(row.createdAt));
    for (const row of maintenances) dates.add(dayOf(row.startAt));
    for (const row of expenses) dates.add(dayOf(row.date));

    const rates = new Map();
    for (const date of dates) rates.set(date, await madPerEurOn(date));
    const bookingRateById = new Map(
      bookings.map((booking) => [booking.id, rates.get(dayOf(booking.createdAt))])
    );

    const plan = [];
    const jsonUpdates = [];
    const add = (model, id, field, value, rate) => {
      if (value === null || value === undefined || Number(value) === 0) return;
      const converted = roundEur(value, rate.madPerEur);
      if (converted === Number(value).toFixed(2)) return;
      plan.push({
        model,
        id,
        field,
        original: Number(value),
        converted: Number(converted),
        madPerEur: rate.madPerEur,
        rateDate: rate.rateDate,
        valueDate: rate.requestedDate,
      });
    };

    for (const row of cars) {
      const rate = rates.get(today);
      for (const field of ["dailyPrice", "weeklyPrice", "monthlyPrice", "deposit"]) add("Car", row.id, field, row[field], rate);
    }
    for (const row of bookings) {
      const rate = rates.get(dayOf(row.createdAt));
      for (const field of ["dailyPriceSnapshot", "extrasTotal", "discount", "deposit", "totalPrice"]) add("Booking", row.id, field, row[field], rate);
    }
    for (const row of payments) add("Payment", row.id, "amount", row.amount, bookingRateById.get(row.bookingId));
    for (const row of invoices) {
      const rate = bookingRateById.get(row.bookingId);
      for (const field of ["subtotal", "discount", "taxAmount", "total"]) add("Invoice", row.id, field, row[field], rate);
      if (row.items) {
        const items = JSON.parse(row.items);
        for (const item of items) {
          if (typeof item.unit === "number") add("InvoiceItem", row.id, "items.unit", item.unit, rate);
          if (typeof item.amount === "number") add("InvoiceItem", row.id, "items.amount", item.amount, rate);
          if (typeof item.unit === "number") item.unit = Number(roundEur(item.unit, rate.madPerEur));
          if (typeof item.amount === "number") item.amount = Number(roundEur(item.amount, rate.madPerEur));
        }
        jsonUpdates.push({ model: "Invoice", id: row.id, field: "items", value: JSON.stringify(items) });
      }
    }
    for (const row of contracts) {
      const rate = rates.get(dayOf(row.createdAt));
      for (const field of ["dailyRate", "total", "deposit"]) add("Contract", row.id, field, row[field], rate);
    }
    for (const row of maintenances) add("Maintenance", row.id, "cost", row.cost, rates.get(dayOf(row.startAt)));
    for (const row of expenses) add("Expense", row.id, "amount", row.amount, rates.get(dayOf(row.date)));
    for (const row of promotions) {
      if (row.type === "FIXED") add("Promotion", row.id, "value", row.value, rates.get(today));
    }

    const documentHashes = documents.map((document) => {
      const actual = crypto.createHash("sha256").update(Buffer.from(document.bytes)).digest("hex");
      return { id: document.id, kind: document.kind, storedHash: document.hash, actualHash: actual, matches: actual === document.hash };
    });

    const totals = {};
    for (const entry of plan) {
      const key = `${entry.model}.${entry.field}`;
      totals[key] ||= { count: 0, original: 0, converted: 0 };
      totals[key].count += 1;
      totals[key].original += entry.original;
      totals[key].converted += entry.converted;
    }

    const report = {
      mode: APPLY ? "apply" : "dry-run",
      markerKey: MARKER_KEY,
      generatedAt: new Date().toISOString(),
      recordCounts: {
        cars: cars.length,
        bookings: bookings.length,
        payments: payments.length,
        invoices: invoices.length,
        contracts: contracts.length,
        maintenances: maintenances.length,
        expenses: expenses.length,
        promotions: promotions.length,
        contractDocuments: documents.length,
      },
      rates: Object.fromEntries(rates),
      changes: plan,
      jsonUpdates: jsonUpdates.map(({ model, id, field }) => ({ model, id, field })),
      totals,
      contractDocuments: documentHashes,
    };

    if (!APPLY) {
      const file = writeReport("currency-eur-dry-run.json", report);
      console.log(`Dry run complete: ${plan.length} field changes; report ${file}`);
    } else {
      const dbPath = databasePath();
      await prisma.$executeRawUnsafe("PRAGMA wal_checkpoint(TRUNCATE)");
      const backupDirectory = path.join(process.cwd(), "_scratch", "currency-eur-backups");
      fs.mkdirSync(backupDirectory, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const backupPath = path.join(backupDirectory, `${path.basename(dbPath)}-${stamp}.bak`);
      fs.copyFileSync(dbPath, backupPath);
      report.backupPath = backupPath;

      await prisma.$transaction(async (tx) => {
        for (const entry of plan) {
          if (entry.model === "InvoiceItem") continue;
          await tx[entry.model].update({ where: { id: entry.id }, data: { [entry.field]: entry.converted } });
        }
        for (const entry of jsonUpdates) {
          await tx[entry.model].update({ where: { id: entry.id }, data: { [entry.field]: entry.value } });
        }
        await tx.siteSetting.upsert({
          where: { key: MARKER_KEY },
          create: {
            key: MARKER_KEY,
            value: JSON.stringify({ currency: "EUR", migratedAt: new Date().toISOString(), method: "dated Bank Al-Maghrib rates" }),
          },
          update: {
            value: JSON.stringify({ currency: "EUR", migratedAt: new Date().toISOString(), method: "dated Bank Al-Maghrib rates" }),
          },
        });
      });
      await prisma.$executeRawUnsafe("PRAGMA wal_checkpoint(TRUNCATE)");

      const file = writeReport(`currency-eur-migration-${stamp}.json`, report);
      console.log(`EUR migration complete: ${plan.length} field changes; backup ${backupPath}; report ${file}`);
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
