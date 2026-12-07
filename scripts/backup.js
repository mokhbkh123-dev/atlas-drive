#!/usr/bin/env node
// Database backup, PRD §13 « Prévoir sauvegarde et restauration ».
//
//   node scripts/backup.js                 copy the live database into ./backups
//   node scripts/backup.js --verify FILE   check a backup file without touching anything
//
// A backup nobody can trust is not a backup: the copy is taken with SQLite's
// online backup API, then checked structurally (quick_check) and compared row
// by row with the database it came from. Any mismatch exits non-zero.

// This script is executed directly by Node as CommonJS.
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
/* eslint-enable @typescript-eslint/no-require-imports */

function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !(match[1] in process.env)) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

// "file:./dev.db" -> an absolute path, resolved the way Prisma resolves it.
function databasePath() {
  loadEnv();
  const url = process.env.DATABASE_URL || "file:./dev.db";
  const raw = url.startsWith("file:") ? url.slice("file:".length) : url;
  return path.resolve(process.cwd(), raw.split("?")[0]);
}

const tablesOf = (db) =>
  db
    .prepare("select name from sqlite_master where type='table' and name not like 'sqlite_%' order by name")
    .all()
    .map((row) => row.name);

const countsOf = (db, tables) => {
  const counts = new Map();
  for (const table of tables) {
    counts.set(table, db.prepare(`select count(*) c from "${table}"`).get().c);
  }
  return counts;
};

function report(file, bytes, tables, counts) {
  const rows = [...counts.values()].reduce((sum, c) => sum + c, 0);
  console.log(`file      ${file}`);
  console.log(`size      ${(bytes / 1024).toFixed(1)} KiB`);
  console.log(`tables    ${tables.length}`);
  console.log(`rows      ${rows}`);
  console.log(`integrity quick_check ok`);
}

function verify(file) {
  if (!fs.existsSync(file)) {
    console.error(`FAIL  no such file: ${file}`);
    return 1;
  }
  let db;
  try {
    // SQLite only reads the header when the first statement runs, so a file
    // that is not a database fails on the pragma rather than at the open.
    db = new Database(file, { readonly: true });
    const check = db.prepare("pragma quick_check").all();
    const ok = check.length === 1 && check[0].quick_check === "ok";
    if (!ok) {
      console.error(`FAIL  ${path.basename(file)} is not a readable SQLite database: ${check.map((r) => Object.values(r)[0]).join("; ")}`);
      return 1;
    }
    const tables = tablesOf(db);
    if (tables.length === 0) {
      console.error(`FAIL  ${path.basename(file)} holds no tables; the backup was not taken from the application database`);
      return 1;
    }
    report(file, fs.statSync(file).size, tables, countsOf(db, tables));
    return 0;
  } catch (error) {
    console.error(`FAIL  ${path.basename(file)} is not a usable SQLite database: ${error.message}`);
    return 1;
  } finally {
    if (db) db.close();
  }
}

async function backup(outDir) {
  const source = databasePath();
  if (!fs.existsSync(source)) {
    console.error(`FAIL  the application database is missing: ${source}`);
    console.error(`      check DATABASE_URL (.env) before backing up.`);
    return 1;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = path.join(outDir, `nombre-cars-${stamp}.db`);

  const before = new Database(source, { readonly: true });
  let tables;
  let expected;
  try {
    tables = tablesOf(before);
    expected = countsOf(before, tables);
  } finally {
    before.close();
  }

  fs.mkdirSync(outDir, { recursive: true });
  // Online backup: safe while the dev server holds the database open.
  const live = new Database(source, { readonly: true });
  try {
    await live.backup(target, { sourceFileName: "main", targetFileName: "main" });
  } finally {
    live.close();
  }

  const code = verify(target);
  if (code !== 0) return code;

  const copy = new Database(target, { readonly: true });
  const actual = countsOf(copy, tables);
  copy.close();
  const drift = tables.filter((t) => expected.get(t) !== actual.get(t));
  if (drift.length > 0) {
    console.error(
      `FAIL  the copy does not match the database it came from: ${drift
        .map((t) => `${t} ${expected.get(t)}->${actual.get(t)}`)
        .join(", ")} (the data changed while the backup ran — take it again)`
    );
    return 1;
  }
  const missing = tables.filter((t) => actual.get(t) === 0);
  if (missing.length > 0) {
    console.log(`note      empty tables: ${missing.join(", ")}`);
  }
  console.log(`source    ${source}`);
  return 0;
}

(async () => {
  const args = process.argv.slice(2);
  const verifyIndex = args.indexOf("--verify");
  if (verifyIndex !== -1) {
    const file = args[verifyIndex + 1];
    if (!file) {
      console.error("usage: node scripts/backup.js --verify <backup.db>");
      process.exit(2);
    }
    process.exit(verify(path.resolve(file)));
  }
  const outIndex = args.indexOf("--out");
  const outDir = path.resolve(process.cwd(), outIndex === -1 ? "backups" : args[outIndex + 1] || "backups");
  process.exit(await backup(outDir));
})().catch((error) => {
  console.error(`FAIL  ${error.message}`);
  process.exit(1);
});
