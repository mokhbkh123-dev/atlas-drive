#!/usr/bin/env node
/**
 * Migration script: Move local uploaded images to Vercel Blob
 * and update database records with new URLs.
 * 
 * Run with: node scripts/migrate-to-blob.mjs --apply
 * Dry run (default): node scripts/migrate-to-blob.mjs
 */

import Database from "better-sqlite3";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const DB_PATH = path.join(PROJECT_ROOT, "dev.db");

const APPLY = process.argv.includes("--apply");

const db = new Database(DB_PATH, { readonly: false });

function detectMime(buffer) {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (
    buffer.length > 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }
  if (
    buffer.length > 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

async function uploadToBlob(folder, data, declaredType) {
  if (data.length === 0) return { ok: false, code: "EMPTY_FILE", message: "Le fichier est vide" };

  const maxBytes = folder === "car" ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
  if (data.length > maxBytes) {
    const limit = Math.round(maxBytes / (1024 * 1024));
    return { ok: false, code: "TOO_LARGE", message: `Image trop volumineuse (${limit} Mo maximum)` };
  }

  const detected = detectMime(data);
  if (!detected) {
    return { ok: false, code: "UNSUPPORTED_TYPE", message: `Format non supporté (${declaredType || "inconnu"}). Utilisez JPEG, PNG ou WebP.` };
  }

  const token = process.env.BLO_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
  const storeId = process.env.BLO_STORE_ID || process.env.BLOB_STORE_ID;
  
  if (!token) {
    console.error("❌ No blob token found. Set BLO_READ_WRITE_TOKEN or BLOB_READ_WRITE_TOKEN.");
    process.exit(1);
  }

  const pathname = `${folder}/${randomUUID()}.${detected.ext}`;

  try {
    const blob = await put(pathname, data, {
      access: "public",
      addRandomSuffix: false,
      contentType: detected.mime,
      token,
      ...(storeId ? { storeId } : {}),
    });

    return { ok: true, url: blob.url, pathname: blob.pathname, size: blob.size, contentType: detected.mime };
  } catch (error) {
    console.error("Blob upload failed:", error);
    return { ok: false, code: "UPLOAD_FAILED", message: "Impossible d'enregistrer le fichier sur le stockage cloud" };
  }
}

async function main() {
  console.log("🔍 Scanning local uploads...");
  
  // Find all car images in database
  const carImages = db.prepare(`
    SELECT ci.id, ci.url, ci.carId, c.slug
    FROM CarImage ci
    JOIN Car c ON ci.carId = c.id
  `).all();
  
  console.log(`Found ${carImages.length} car images in database`);
  
  let migrated = 0;
  let skipped = 0;
  let errors = 0;
  
  for (const img of carImages) {
    // Extract local path from URL (e.g., /uploads/cars/xxx.png -> public/uploads/cars/xxx.png)
    const localPath = path.join(PROJECT_ROOT, "public", img.url.replace(/^\//, ""));
    
    try {
      await fs.access(localPath);
    } catch {
      console.log(`  ⚠️  File not found locally: ${img.url} (already migrated or external)`);
      skipped++;
      continue;
    }
    
    console.log(`\n📦 Migrating: ${img.url}`);
    console.log(`   Car: ${img.slug} (${img.carId})`);
    
    const data = await fs.readFile(localPath);
    const result = await uploadToBlob("car", data, "image/png");
    
    if (!result.ok) {
      console.log(`   ❌ Upload failed: ${result.message}`);
      errors++;
      continue;
    }
    
    console.log(`   ✅ Uploaded to: ${result.url}`);
    
    if (APPLY) {
      db.prepare(`UPDATE CarImage SET url = ? WHERE id = ?`).run(result.url, img.id);
      console.log(`   💾 Database updated`);
      migrated++;
    } else {
      console.log(`   🔍 Dry run - would update database`);
      migrated++;
    }
  }
  
  // Also check site images in settings
  const siteSettings = db.prepare(`
    SELECT key, value FROM SiteSetting WHERE key IN ('logo', 'favicon', 'hero_image')
  `).all();
  
  for (const setting of siteSettings) {
    if (setting.value.startsWith("/uploads/site/")) {
      const localPath = path.join(PROJECT_ROOT, "public", setting.value.replace(/^\//, ""));
      try {
        await fs.access(localPath);
        console.log(`\n📦 Migrating site setting: ${setting.key}`);
        const data = await fs.readFile(localPath);
        const result = await uploadToBlob("site", data, "image/png");
        if (result.ok) {
          console.log(`   ✅ Uploaded to: ${result.url}`);
          if (APPLY) {
            db.prepare(`UPDATE SiteSetting SET value = ? WHERE key = ?`).run(result.url, setting.key);
            console.log(`   💾 Database updated`);
            migrated++;
          } else {
            console.log(`   🔍 Dry run`);
            migrated++;
          }
        }
      } catch {
        console.log(`   ⚠️  File not found: ${setting.value}`);
        skipped++;
      }
    }
  }
  
  console.log("\n" + "=".repeat(50));
  console.log("📊 MIGRATION SUMMARY");
  console.log("=".repeat(50));
  console.log(`   Migrated: ${migrated}`);
  console.log(`   Skipped:  ${skipped}`);
  console.log(`   Errors:   ${errors}`);
  console.log(`   Mode:     ${APPLY ? "APPLIED" : "DRY RUN"}`);
  
  if (!APPLY) {
    console.log("\n💡 Run with --apply to persist changes:");
    console.log("   node scripts/migrate-to-blob.mjs --apply");
  }
  
  db.close();
  process.exit(errors > 0 ? 1 : 0);
}

main().catch(async (err) => {
  console.error("Fatal error:", err);
  db.close();
  process.exit(1);
});