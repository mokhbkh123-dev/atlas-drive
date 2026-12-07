#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes, randomUUID, scryptSync } from "node:crypto";
import { access, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const RESERVED = ["CONFIRMED", "READY_FOR_PICKUP", "IN_PROGRESS"];
const DAILY_PRICE = 317.25;
const DEPOSIT = 2500;
const DAY = 86_400_000;
const EPOCH = Date.UTC(new Date().getUTCFullYear() + 1, 0, 1, 10);
const at = (days) => new Date(EPOCH + days * DAY);
const snapshot = (row) => JSON.parse(JSON.stringify(row));
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const interrupted = new AbortController();
const children = [];
let attempted = 0;
let passed = 0;

function bounded(promise, milliseconds, label, signal = interrupted.signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => finish(reject, new Error(`${label} timed out`)), milliseconds);
    function finish(callback, value) {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      callback(value);
    }
    function onAbort() {
      finish(reject, signal.reason);
    }
    if (signal?.aborted) onAbort();
    else signal?.addEventListener("abort", onAbort, { once: true });
    Promise.resolve(promise).then(
      (value) => finish(resolve, value),
      (error) => finish(reject, error),
    );
  });
}

function spawnOwned(args, env) {
  interrupted.signal.throwIfAborted();
  // Direct node children, not npm/shell wrappers: kill only these exact handles.
  const child = spawn(process.execPath, args, {
    cwd: ROOT,
    env,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const owned = { child, closed: false, output: "", error: null, done: null };
  children.push(owned);
  const capture = (chunk) => {
    owned.output = (owned.output + chunk.toString()).slice(-65_536);
  };
  child.stdout.on("data", capture);
  child.stderr.on("data", capture);
  child.on("error", (error) => { owned.error = error; });
  owned.done = new Promise((resolve) => {
    child.once("close", (code, signal) => {
      owned.closed = true;
      resolve({ code, signal });
    });
  });
  return owned;
}

async function ownedOrigin(owned) {
  let inspect;
  const ready = new Promise((resolve, reject) => {
    inspect = () => {
      const match = owned.output.match(/http:\/\/127\.0\.0\.1:(\d+)/);
      if (match && owned.output.includes("Ready in")) {
        const port = Number(match[1]);
        if (port > 0 && port <= 65535) resolve(`http://127.0.0.1:${port}`);
      }
    };
    owned.child.stdout.on("data", inspect);
    owned.child.stderr.on("data", inspect);
    owned.done.then(({ code, signal }) => {
      reject(owned.error ?? new Error(`Next exited before startup (${code ?? signal})`));
    });
    inspect();
  });
  try {
    return await bounded(ready, 60_000, "Production Next startup");
  } finally {
    owned.child.stdout.off("data", inspect);
    owned.child.stderr.off("data", inspect);
  }
}

async function stopOwned(owned) {
  if (owned.closed) return;
  owned.child.kill("SIGTERM");
  try {
    await bounded(owned.done, 5000, "Child shutdown", null);
  } catch {
    if (!owned.closed) owned.child.kill("SIGKILL");
    await bounded(owned.done, 5000, "Forced child shutdown", null);
  }
}

async function check(name, run) {
  interrupted.signal.throwIfAborted();
  attempted += 1;
  try {
    await run();
    passed += 1;
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

function createCar(db) {
  return db.car.create({
    data: {
      slug: `booking-regression-${randomUUID()}`,
      brand: "Regression",
      model: "Isolated fixture",
      name: "Booking regression car",
      category: "Berline",
      transmission: "Automatique",
      fuelType: "Essence",
      seats: 5,
      doors: 4,
      dailyPrice: DAILY_PRICE,
      deposit: DEPOSIT,
      status: "PUBLISHED",
      operationalStatus: "AVAILABLE",
    },
  });
}

async function runChecks(db, server, origin, admin, password, publicCar) {
  let cookie = "";
  // Documentation IP ranges keep the owned local server's rate-limit buckets separate.
  const IPS = { admin: "192.0.2.10", pricing: "198.51.100.10", pending: "198.51.100.11", limit: "198.51.100.12", other: "198.51.100.13" };

  async function request(route, options = {}) {
    interrupted.signal.throwIfAborted();
    assert.equal(server.closed, false, "The owned Next process must still be running");
    const headers = {
      "Content-Type": "application/json",
      "x-forwarded-for": options.ip ?? IPS.admin,
    };
    const session = options.cookie ?? cookie;
    if (session) headers.Cookie = session;
    const response = await fetch(`${origin}${route}`, {
      method: options.method ?? "PATCH",
      headers,
      body: options.rawBody ?? JSON.stringify(options.body),
      redirect: "manual", // Never follow a redirect to another server.
      signal: AbortSignal.any([interrupted.signal, AbortSignal.timeout(30_000)]),
    });
    const text = await response.text();
    assert.match(response.headers.get("content-type") ?? "", /application\/json/i,
      `${route}: expected JSON, got HTTP ${response.status}: ${text.slice(0, 500)}`);
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      assert.fail(`${route}: invalid JSON (HTTP ${response.status}): ${text.slice(0, 500)}`);
    }
    return { status: response.status, data, headers: response.headers };
  }

  function expectError(result, status, code) {
    assert.equal(result.status, status, JSON.stringify(result.data));
    assert.equal(result.data.code, code);
    assert.equal(typeof result.data.error, "string");
    assert.ok(result.data.error.length > 0);
    assert.notEqual(result.data.success, true);
  }

  const getBooking = (id) => db.booking.findUniqueOrThrow({ where: { id } });
  const routeFor = (id) => `/api/admin/bookings/${encodeURIComponent(id)}`;
  const patchStatus = (id, status) => request(routeFor(id), { body: { status } });
  const unchanged = async (before) => assert.deepEqual(snapshot(await getBooking(before.id)), snapshot(before), "Rejected request changed the booking row");

  function booking(car, overrides = {}) {
    const status = overrides.status ?? "PENDING";
    return db.booking.create({
      data: {
        publicRef: `TEST-${randomUUID()}`,
        carId: car.id,
        customerName: "Ephemeral booking customer",
        customerPhone: "+12025550123",
        pickupAt: at(0),
        returnAt: at(4),
        pickupLocation: "Test pickup",
        returnLocation: "Test return",
        dailyPriceSnapshot: DAILY_PRICE,
        totalPrice: DAILY_PRICE * 4,
        deposit: DEPOSIT,
        source: "ADMIN",
        status,
        confirmedById: RESERVED.includes(status) ? admin.id : null,
        ...overrides,
      },
    });
  }

  function maintenance(car, overrides = {}) {
    return db.maintenance.create({
      data: { carId: car.id, startAt: at(1), endAt: at(3), status: "SCHEDULED", ...overrides },
    });
  }

  async function expectUpdated(result, before, status) {
    assert.equal(result.status, 200, JSON.stringify(result.data));
    assert.equal(result.data.success, true);
    assert.equal(result.data.booking.id, before.id);
    assert.equal(result.data.booking.status, status);
    const stored = await getBooking(before.id);
    assert.equal(stored.status, status);
    assert.equal(stored.publicRef, before.publicRef);
    assert.equal(stored.carId, before.carId);
    assert.equal(stored.pickupAt.toISOString(), before.pickupAt.toISOString());
    assert.equal(stored.returnAt.toISOString(), before.returnAt.toISOString());
    if (RESERVED.includes(status)) assert.equal(stored.confirmedById, admin.id);
    if (status === "IN_PROGRESS") assert.ok(stored.pickedUpAt instanceof Date);
    return stored;
  }

  function publicPayload(car, overrides = {}) {
    return {
      carId: car.id,
      customerName: "Public regression customer",
      customerPhone: "+12025550124",
      customerEmail: "booking-regression@example.invalid",
      pickupAt: at(0).toISOString(),
      returnAt: at(4).toISOString(),
      pickupLocation: "Test pickup",
      returnLocation: "Test return",
      ...overrides,
    };
  }

  async function publicCreate(payload, ip) {
    const result = await request("/api/booking", { method: "POST", body: payload, cookie: "", ip });
    assert.equal(result.status, 201, JSON.stringify(result.data));
    assert.equal(result.data.success, true);
    assert.equal(typeof result.data.publicRef, "string");
    assert.ok(result.data.publicRef.length > 0);
    const stored = await db.booking.findUniqueOrThrow({ where: { publicRef: result.data.publicRef } });
    assert.equal(stored.status, "PENDING");
    assert.equal(stored.source, "WEB");
    assert.equal(stored.carId, payload.carId);
    assert.equal(stored.customerName, payload.customerName);
    assert.equal(stored.pickupAt.toISOString(), payload.pickupAt);
    assert.equal(stored.returnAt.toISOString(), payload.returnAt);
    assert.equal(Number(stored.dailyPriceSnapshot), DAILY_PRICE);
    assert.equal(Number(stored.totalPrice), DAILY_PRICE * 4);
    assert.equal(Number(stored.deposit), DEPOSIT);
    assert.equal(Number(stored.extrasTotal), 0);
    assert.equal(Number(stored.discount), 0);
    assert.equal(stored.confirmedById, null);
    return stored;
  }

  await check("ephemeral admin login uses the isolated database", async () => {
    const result = await request("/api/admin/auth/login", { method: "POST", body: { email: admin.email, password } });
    assert.equal(result.status, 200, JSON.stringify(result.data));
    assert.equal(result.data.success, true);
    assert.equal(result.data.user.email, admin.email);
    const sessionHeader = result.headers.getSetCookie().find((value) => value.startsWith("ad_session="));
    assert.ok(sessionHeader, "Login must issue the real session cookie");
    cookie = sessionHeader.split(";")[0];
    // Manually sending the production Secure cookie is intentional on loopback.
    const session = await db.session.findUniqueOrThrow({ where: { tokenHash: sha256(cookie.slice("ad_session=".length)) } });
    assert.equal(session.userId, admin.id);
    assert.ok(session.expiresAt.getTime() > Date.now());
  });

  const guarded = await booking(publicCar);
  for (const [name, suppliedCookie] of [["no session", ""], ["forged session", `ad_session=${randomBytes(32).toString("hex")}`]]) {
    await check(`admin auth denial: ${name}`, async () => {
      expectError(await request(routeFor(guarded.id), { body: { status: "CONFIRMED" }, cookie: suppliedCookie }), 401, "UNAUTHORIZED");
      await unchanged(guarded);
    });
  }

  await check("staff without reservations permission is denied", async () => {
    const user = await db.user.create({ data: { name: "Regression finance", email: `${randomUUID()}@example.invalid`, passwordHash: admin.passwordHash, role: "FINANCE" } });
    const token = randomBytes(32).toString("hex");
    await db.session.create({ data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + DAY) } });
    expectError(await request(routeFor(guarded.id), { body: { status: "CONFIRMED" }, cookie: `ad_session=${token}` }), 403, "FORBIDDEN");
    await unchanged(guarded);
  });

  for (const [name, rawBody] of [
    ["malformed JSON", "{not-json"],
    ["null body", "null"],
    ["missing status", "{}"],
    ["null status", '{"status":null}'],
    ["numeric status", '{"status":42}'],
    ["object status", '{"status":{}}'],
    ["unknown status", '{"status":"NOT_A_STATUS"}'],
    ["primitive body", '"CONFIRMED"'],
    ["invalid cancellation reason", '{"status":"CANCELLED","cancellationReason":42}'],
  ]) {
    await check(`invalid status body returns 400: ${name}`, async () => {
      expectError(await request(routeFor(guarded.id), { rawBody }), 400, "INVALID_STATUS");
      await unchanged(guarded);
    });
  }

  await check("missing booking returns 404", async () => {
    const count = await db.booking.count();
    expectError(await patchStatus(`missing-${randomUUID()}`, "CONFIRMED"), 404, "BOOKING_NOT_FOUND");
    assert.equal(await db.booking.count(), count);
  });

  await check("public reference persists PENDING with catalogue pricing, not injected prices", async () => {
    const before = await db.booking.count({ where: { carId: publicCar.id } });
    const stored = await publicCreate(publicPayload(publicCar, {
      dailyPrice: 1,
      dailyPriceSnapshot: 1,
      totalPrice: 1,
      deposit: 0,
      extrasTotal: 999,
      discount: 999,
      status: "CONFIRMED",
      publicRef: "INJECTED-REFERENCE",
    }), IPS.pricing);
    assert.notEqual(stored.publicRef, "INJECTED-REFERENCE");
    assert.equal(await db.booking.count({ where: { carId: publicCar.id } }), before + 1);
  });

  await check("two overlapping public PENDING requests are both accepted", async () => {
    const car = await createCar(db);
    const first = await publicCreate(publicPayload(car), IPS.pending);
    const second = await publicCreate(publicPayload(car, { pickupAt: at(1).toISOString(), returnAt: at(5).toISOString() }), IPS.pending);
    assert.notEqual(first.publicRef, second.publicRef);
    assert.equal(await db.booking.count({ where: { carId: car.id, status: "PENDING" } }), 2);
    await unchanged(first);
  });

  for (const target of RESERVED) {
    for (const blockerStatus of RESERVED) {
      await check(`${target} rejects overlap with ${blockerStatus} without changing either row`, async () => {
        const car = await createCar(db);
        const blocker = await booking(car, { status: blockerStatus, pickupAt: at(1), returnAt: at(5) });
        const candidate = await booking(car);
        expectError(await patchStatus(candidate.id, target), 400, "BOOKING_CONFLICT");
        await unchanged(candidate);
        await unchanged(blocker);
      });
    }
    for (const maintenanceStatus of ["SCHEDULED", "IN_PROGRESS"]) {
      await check(`${target} rejects ${maintenanceStatus} maintenance without changing the booking`, async () => {
        const car = await createCar(db);
        await maintenance(car, { status: maintenanceStatus });
        const candidate = await booking(car);
        expectError(await patchStatus(candidate.id, target), 400, "MAINTENANCE_CONFLICT");
        await unchanged(candidate);
      });
    }

    await check(`${target} rechecks conflicts even when the booking already has that status`, async () => {
      const car = await createCar(db);
      const candidate = await booking(car, { status: target });
      await maintenance(car);
      expectError(await patchStatus(candidate.id, target), 400, "MAINTENANCE_CONFLICT");
      await unchanged(candidate);
    });

    await check(`PENDING does not block a direct promotion to ${target}`, async () => {
      const car = await createCar(db);
      const candidate = await booking(car);
      const enquiry = await booking(car);
      await expectUpdated(await patchStatus(candidate.id, target), candidate, target);
      await unchanged(enquiry);
    });

    await check(`${target} allows identical booking boundaries in both directions`, async () => {
      const car = await createCar(db);
      await booking(car, { status: "CONFIRMED", pickupAt: at(-4), returnAt: at(0) });
      await booking(car, { status: "IN_PROGRESS", pickupAt: at(4), returnAt: at(8) });
      const candidate = await booking(car);
      await expectUpdated(await patchStatus(candidate.id, target), candidate, target);
    });

    await check(`${target} allows identical maintenance boundaries in both directions`, async () => {
      const car = await createCar(db);
      await maintenance(car, { startAt: at(-4), endAt: at(0), status: "SCHEDULED" });
      await maintenance(car, { startAt: at(4), endAt: at(8), status: "IN_PROGRESS" });
      const candidate = await booking(car);
      await expectUpdated(await patchStatus(candidate.id, target), candidate, target);
    });
  }

  await check("target PENDING does not reserve or require an unoccupied period", async () => {
    const car = await createCar(db);
    const blocker = await booking(car, { status: "CONFIRMED" });
    await maintenance(car);
    const candidate = await booking(car, { status: "REJECTED" });
    await expectUpdated(await patchStatus(candidate.id, "PENDING"), candidate, "PENDING");
    await unchanged(blocker);
  });

  await check("confirmation, ready, and pickup updates exclude self and preserve the pickup timestamp", async () => {
    const car = await createCar(db);
    let current = await booking(car);
    for (const status of RESERVED) {
      current = await expectUpdated(await patchStatus(current.id, status), current, status);
      const pickedUpAt = current.pickedUpAt?.toISOString();
      current = await expectUpdated(await patchStatus(current.id, status), current, status);
      assert.equal(current.pickedUpAt?.toISOString(), pickedUpAt);
    }
  });

  // Retrying would hide a locked transaction or a double-confirmation regression.
  for (let round = 1; round <= 3; round += 1) {
    await check(`racing overlapping confirmations: exactly one winner (round ${round})`, async () => {
      const car = await createCar(db);
      const candidates = [await booking(car), await booking(car, { pickupAt: at(1), returnAt: at(5) })];
      const results = await Promise.all(candidates.map((row) => patchStatus(row.id, "CONFIRMED")));
      assert.deepEqual(results.map((result) => result.status).sort((a, b) => a - b), [200, 400], JSON.stringify(results.map((result) => result.data)));
      for (let index = 0; index < results.length; index += 1) {
        if (results[index].status === 200) {
          await expectUpdated(results[index], candidates[index], "CONFIRMED");
        } else {
          expectError(results[index], 400, "BOOKING_CONFLICT");
          await unchanged(candidates[index]);
        }
      }
      assert.equal(await db.booking.count({ where: { carId: car.id, status: { in: RESERVED } } }), 1);
      assert.equal(await db.booking.count({ where: { carId: car.id, status: "PENDING" } }), 1);
    });
  }

  for (const status of RESERVED) {
    await check(`cancelling ${status} releases capacity`, async () => {
      const car = await createCar(db);
      const blocking = await booking(car, { status });
      const candidate = await booking(car);
      expectError(await patchStatus(candidate.id, "CONFIRMED"), 400, "BOOKING_CONFLICT");
      await unchanged(candidate);
      const result = await request(routeFor(blocking.id), { body: { status: "CANCELLED", cancellationReason: "  Regression cancellation  " } });
      const cancelled = await expectUpdated(result, blocking, "CANCELLED");
      assert.ok(cancelled.cancelledAt instanceof Date);
      assert.equal(cancelled.cancellationReason, "Regression cancellation");
      await expectUpdated(await patchStatus(candidate.id, "CONFIRMED"), candidate, "CONFIRMED");
      await unchanged(cancelled);
    });
  }

  await check("production limit: five accepted requests, sixth 429 with Retry-After, separate IP unaffected", async () => {
    const car = await createCar(db);
    const payload = publicPayload(car);
    const refs = new Set();
    for (let index = 0; index < 5; index += 1) {
      refs.add((await publicCreate(payload, IPS.limit)).publicRef);
    }
    assert.equal(refs.size, 5);
    const before = await db.booking.findMany({ where: { carId: car.id }, orderBy: { id: "asc" } });
    assert.equal(before.length, 5);
    const denied = await request("/api/booking", { method: "POST", body: payload, cookie: "", ip: IPS.limit });
    expectError(denied, 429, "RATE_LIMITED");
    const header = denied.headers.get("retry-after");
    assert.match(header ?? "", /^\d+$/, "Retry-After must be an integer number of seconds");
    assert.ok(Number(header) >= 1 && Number(header) <= 15 * 60);
    assert.equal(denied.data.retryAfterSec, Number(header));
    assert.deepEqual(snapshot(await db.booking.findMany({ where: { carId: car.id }, orderBy: { id: "asc" } })), snapshot(before));
    await publicCreate(payload, IPS.other);
    assert.equal(await db.booking.count({ where: { carId: car.id } }), 6);
  });
}

async function main() {
  let directory;
  let db;
  let server;
  let failed = false;
  const onSignal = (signal) => interrupted.abort(new Error(`Interrupted by ${signal}`));
  const onSigint = () => onSignal("SIGINT");
  const onSigterm = () => onSignal("SIGTERM");
  process.on("SIGINT", onSigint);
  process.on("SIGTERM", onSigterm);

  try {
    await access(path.join(ROOT, ".next", "BUILD_ID")).catch(() => {
      throw new Error("Production build missing. Finish the production build before running scripts/check-bookings.mjs; this runner never builds or uses next dev.");
    });
    // A fresh path prevents environment variables from selecting an existing database.
    directory = await mkdtemp(path.join(tmpdir(), "atlas-bookings-regression-"));
    const databasePath = path.join(directory, "bookings.sqlite");
    // The adapter strips 'file:' itself; a file:/// URL is not portable here.
    const databaseUrl = `file:${databasePath.replaceAll("\\", "/")}`;
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (/whatsapp/i.test(key)) env[key] = "";
    }
    Object.assign(env, {
      DATABASE_URL: databaseUrl,
      NODE_ENV: "production",
      NODE_OPTIONS: "",
      NEXT_TELEMETRY_DISABLED: "1",
      CHECKPOINT_DISABLE: "1",
      PORT: "0",
      // Nonempty, digit-free sentinels override environment files and inlined phone numbers.
      WHATSAPP_NUMBER: "disabled-for-booking-regression",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "disabled-for-booking-regression",
    });

    const schema = spawnOwned([
      path.join(ROOT, "node_modules", "prisma", "build", "index.js"), "db", "push",
      "--config", path.join(ROOT, "prisma.config.ts"),
      "--schema", path.join(ROOT, "prisma", "schema.prisma"),
    ], env);
    const schemaExit = await bounded(schema.done, 120_000, "Isolated prisma db push");
    assert.equal(schemaExit.code, 0, `prisma db push failed: ${schema.error ?? ""}\n${schema.output}`);
    await access(databasePath);
    db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: databaseUrl }) });
    await db.$connect();
    assert.equal(await db.user.count(), 0, "Fresh database must not contain users");
    assert.equal(await db.booking.count(), 0, "Fresh database must not contain bookings");
    const password = randomBytes(32).toString("hex");
    const salt = randomBytes(16).toString("hex");
    const passwordHash = `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
    const admin = await db.user.create({ data: {
      name: "Ephemeral booking administrator",
      email: `booking-regression-${randomUUID()}@example.invalid`,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    } });
    const car = await createCar(db);

    // Port 0 avoids racing another process for a previously probed free port.
    server = spawnOwned([
      require.resolve("next/dist/bin/next"), "start", ROOT,
      "--hostname", "127.0.0.1", "--port", "0",
    ], env);
    const origin = await ownedOrigin(server);
    console.log(`Isolated booking regressions: ${origin}`);
    await runChecks(db, server, origin, admin, password, car);
  } catch (error) {
    failed = true;
    interrupted.abort(error);
    console.error(error instanceof Error ? error.stack : error);
    if (server?.output) console.error(`Owned Next output:\n${server.output}`);
  } finally {
    // SQLite files must remain until the owned server has released them.
    for (const child of [...children].reverse()) {
      try {
        await stopOwned(child);
      } catch (error) {
        failed = true;
        console.error("Owned child cleanup failed:", error);
      }
    }
    try {
      if (db) await db.$disconnect();
    } catch (error) {
      failed = true;
      console.error("Fixture client cleanup failed:", error);
    }
    if (directory) {
      try {
        assert.ok(children.every((child) => child.closed), "Refusing to delete a database while an owned child is still running");
        await rm(directory, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
      } catch (error) {
        failed = true;
        console.error(`Temporary directory cleanup failed (${directory}):`, error);
      }
    }
    process.off("SIGINT", onSigint);
    process.off("SIGTERM", onSigterm);
    console.log(`Booking regressions: ${passed}/${attempted} checks passed${failed ? "; run failed" : ""}.`);
    if (failed) process.exitCode = 1;
  }
}

await main();
