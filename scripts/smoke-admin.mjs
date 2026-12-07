/**
 * Smoke test for the admin auth flow (run against `npm run start`).
 *   node scripts/smoke-admin.mjs
 *   SMOKE_BASE=http://localhost:3111 node scripts/smoke-admin.mjs
 */
import fs from "node:fs";

const BASE = process.env.SMOKE_BASE || "http://localhost:3000";
const env = {};
if (fs.existsSync(".env")) {
  for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}
const adminEmail = process.env.ADMIN_EMAIL || env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD;
if (!adminEmail || !adminPassword) {
  console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  process.exit(2);
}

function fmt(res) {
  return `${res.status} ${res.url || ""} ${res.headers.get("location") || ""}`;
}

async function run() {
  const results = [];
  const ok = (name, pass, extra = "") =>
    results.push(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);

  // 1. Locale redirect on /admin
  let res = await fetch(`${BASE}/admin`, { redirect: "manual" });
  ok("proxy /admin → locale redirect", res.status === 307 || res.status === 308, fmt(res));

  // 2. Unauthenticated /fr/admin → login
  res = await fetch(`${BASE}/fr/admin`, { redirect: "manual" });
  ok(
    "unauthenticated /fr/admin → login",
    res.status === 307 && (res.headers.get("location") || "").includes("/fr/admin/login"),
    fmt(res)
  );

  // 3. API without session → 401
  res = await fetch(`${BASE}/api/admin/cars`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
    redirect: "manual",
  });
  ok("POST /api/admin/cars unauthenticated → 401", res.status === 401, String(res.status));

  // 4. Bad credentials → 401 INVALID_CREDENTIALS
  res = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "nobody@example.com", password: "wrong" }),
  });
  const bad = await res.json().catch(() => ({}));
  ok("bad credentials → 401", res.status === 401 && bad.code === "INVALID_CREDENTIALS", String(res.status));

  // 5. Good credentials → session cookie
  res = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  const good = await res.json().catch(() => ({}));
  const cookie = (res.headers.get("set-cookie") || "").split(";")[0];
  ok(
    "valid credentials → success + cookie",
    res.status === 200 && good.success === true && cookie.startsWith("ad_session="),
    `${res.status} cookie=${cookie.slice(0, 24)}...`
  );

  const authed = { headers: { cookie }, redirect: "manual" };

  // 6. Authenticated /fr/admin → 200
  res = await fetch(`${BASE}/fr/admin`, authed);
  const html = await res.text();
  ok("authenticated /fr/admin → 200", res.status === 200, String(res.status));
  ok("dashboard HTML contains Nombre Cars admin shell", html.includes("Nombre Cars"));

  // 7. /fr/admin/login while authenticated → redirect to /fr/admin
  res = await fetch(`${BASE}/fr/admin/login`, authed);
  ok(
    "authenticated /fr/admin/login → redirect /fr/admin",
    res.status === 307 && (res.headers.get("location") || "").endsWith("/fr/admin"),
    fmt(res)
  );

  // 8. Notifications API works with session
  res = await fetch(`${BASE}/api/admin/notifications?limit=5`, authed);
  const notif = await res.json().catch(() => ({}));
  ok(
    "GET /api/admin/notifications → 200 + shape",
    res.status === 200 && Array.isArray(notif.notifications) && typeof notif.unread === "number",
    String(res.status)
  );

  // 9. Search API with session
  res = await fetch(`${BASE}/api/admin/search?q=BMW`, authed);
  const search = await res.json().catch(() => ({}));
  ok("GET /api/admin/search → 200 + groups", res.status === 200 && Array.isArray(search.groups), String(res.status));

  // 10. Fleet lifecycle — the vehicle created here is removed again below.
  const json = { cookie, "content-type": "application/json" };
  const plate = `SMK${Date.now().toString().slice(-6)}`;
  const smokeCar = {
    brand: "Smoke",
    model: "Runner",
    name: `Smoke ${plate}`,
    year: 2024,
    category: "SUV",
    transmission: "Automatique",
    fuelType: "Essence",
    seats: 5,
    doors: 5,
    dailyPrice: 900,
    deposit: 5000,
    plateNumber: plate,
    internalCode: `INT-${plate}`,
    status: "DRAFT",
    operationalStatus: "MAINTENANCE",
    insuranceExpiryAt: "2027-01-15",
    technicalInspectionAt: "2026-12-01",
    features: ["Climatisation"],
    images: [
      { url: "/uploads/cars/smoke-a.jpg", alt: "cover", isCover: true },
      { url: "/uploads/cars/smoke-b.jpg", alt: "second", isCover: false },
    ],
  };

  res = await fetch(`${BASE}/api/admin/cars`, {
    method: "POST",
    headers: json,
    body: JSON.stringify(smokeCar),
  });
  const created = await res.json().catch(() => ({}));
  ok(
    "POST /api/admin/cars → 201 + compliance dates",
    res.status === 201 &&
      created.car?.plateNumber === plate &&
      created.car?.operationalStatus === "MAINTENANCE" &&
      String(created.car?.insuranceExpiryAt || "").startsWith("2027-01-15"),
    `${res.status} ${JSON.stringify(created).slice(0, 120)}`
  );

  const sourceId = created.car?.id;
  let dupId = null;
  if (sourceId) {
    res = await fetch(`${BASE}/api/admin/cars/${sourceId}/duplicate`, {
      method: "POST",
      headers: json,
      body: JSON.stringify({ nameSuffix: "(test)" }),
    });
    const dup = await res.json().catch(() => ({}));
    dupId = dup.car?.id || null;
    ok(
      "duplicate → 201 draft without plate/internal code",
      res.status === 201 &&
        dup.car?.status === "DRAFT" &&
        dup.car?.plateNumber == null &&
        dup.car?.internalCode == null &&
        dup.car?.operationalStatus === "AVAILABLE" &&
        dup.car?.name.includes("(test)"),
      `${res.status} ${JSON.stringify(dup).slice(0, 160)}`
    );

    if (dupId) {
      res = await fetch(`${BASE}/fr/admin/cars/${dupId}`, authed);
      const dupHtml = await res.text();
      ok(
        "duplicate detail keeps both gallery images",
        res.status === 200 &&
          dupHtml.includes("/uploads/cars/smoke-a.jpg") &&
          dupHtml.includes("/uploads/cars/smoke-b.jpg"),
        String(res.status)
      );

      const setStatus = async (value) => {
        const r = await fetch(`${BASE}/api/admin/cars/${dupId}`, {
          method: "PUT",
          headers: json,
          body: JSON.stringify({ status: value }),
        });
        const b = await r.json().catch(() => ({}));
        return [r.status, b.car?.status];
      };

      const [pubStatus, pubCar] = await setStatus("PUBLISHED");
      ok("publish → PUBLISHED", pubStatus === 200 && pubCar === "PUBLISHED", `${pubStatus} ${pubCar}`);

      res = await fetch(`${BASE}/fr/admin/cars`, authed);
      const listHtml = await res.text();
      ok(
        "fleet list renders the published duplicate",
        res.status === 200 && listHtml.includes("(test)"),
        String(res.status)
      );

      const [archStatus, archCar] = await setStatus("ARCHIVED");
      ok("archive → ARCHIVED", archStatus === 200 && archCar === "ARCHIVED", `${archStatus} ${archCar}`);

      res = await fetch(`${BASE}/api/admin/cars/${dupId}`, {
        method: "PUT",
        headers: json,
        body: JSON.stringify({ status: "NOT_A_STATUS" }),
      });
      ok("invalid status → 400", res.status === 400, String(res.status));
    }
  }

  res = await fetch(`${BASE}/api/admin/cars/does-not-exist/duplicate`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({}),
  });
  ok("duplicate unknown vehicle → 404", res.status === 404, String(res.status));

  // Cleanup: only the two rows this run created.
  for (const id of [dupId, sourceId].filter(Boolean)) {
    await fetch(`${BASE}/api/admin/cars/${id}`, { method: "DELETE", headers: { cookie } });
  }

  // 11. Logout revokes session
  res = await fetch(`${BASE}/api/admin/auth/logout`, { method: "POST", headers: { cookie } });
  ok("logout → 200", res.status === 200, String(res.status));
  res = await fetch(`${BASE}/fr/admin`, authed);
  ok(
    "session revoked → redirect login",
    res.status === 307 && (res.headers.get("location") || "").includes("/login"),
    fmt(res)
  );

  // 12. Arabic RTL page renders
  res = await fetch(`${BASE}/ar/admin/login`);
  const arHtml = await res.text();
  ok("ar/admin/login renders RTL", res.status === 200 && arHtml.includes('dir="rtl"'), String(res.status));

  // 13. Public site intact
  res = await fetch(`${BASE}/fr`);
  ok("public /fr still 200", res.status === 200, String(res.status));

  console.log(results.join("\n"));
  const failed = results.filter((r) => r.startsWith("FAIL")).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}

run().catch((e) => {
  console.error("smoke error:", e.message);
  process.exit(1);
});
