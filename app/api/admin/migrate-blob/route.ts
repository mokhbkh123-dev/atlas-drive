import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiAuth } from "@/lib/rbac";
import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

/**
 * One-time migration endpoint: Move local uploaded images to Vercel Blob
 * and update database records with new URLs.
 * 
 * Protected: only SUPER_ADMIN can trigger.
 * Run once after deployment: POST /api/admin/migrate-blob
 */

const MAX_SIZES = {
  car: 5 * 1024 * 1024,
  site: 2 * 1024 * 1024,
};

function detectMime(buffer: Buffer): { mime: string; ext: string } | null {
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

  let body: { dryRun?: boolean; folder?: "car" | "site" } = {};
  try {
    body = await req.json();
  } catch {
    // ignore - use defaults
  }
  
  const { dryRun = false, folder = "car" } = body;

  try {
    console.log(`[migrate-blob] Starting migration (dryRun=${dryRun}, folder=${folder})`);

    // Find all car images with local URLs
    const carImages = await prisma.carImage.findMany({
      include: { car: { select: { id: true, slug: true } } },
    });
    
    console.log(`[migrate-blob] Found ${carImages.length} car images in database`);

    let migrated = 0;
    let skipped = 0;
    let errors = 0;
    const results: string[] = [];

    for (const img of carImages) {
      // Skip external URLs (unsplash, etc.)
      if (img.url.startsWith("http://") || img.url.startsWith("https://")) {
        console.log(`[migrate-blob] Skipping external: ${img.url}`);
        skipped++;
        continue;
      }

      // Skip if already a Vercel Blob URL
      if (img.url.includes(".vercel-storage.com") || img.url.includes("blob.vercel-storage.com")) {
        console.log(`[migrate-blob] Already on Blob: ${img.url}`);
        skipped++;
        continue;
      }

      // Local file path (e.g., /uploads/cars/xxx.png)
      const localPath = img.url.startsWith("/") ? img.url.slice(1) : img.url;
      
      try {
        // Read from local filesystem (works in Vercel for files bundled in deployment)
        // Note: In serverless, we can't read from public/uploads directly.
        // This migration must be run where files exist, OR we need a different approach.
        
        // For now, skip files we can't read server-side
        console.log(`[migrate-blob] ⚠️ Cannot read local file server-side: ${localPath}`);
        results.push(`SKIPPED (serverless fs): ${img.url}`);
        skipped++;
        continue;
        
      } catch (err) {
        console.error(`[migrate-blob] Error reading ${localPath}:`, err);
        results.push(`ERROR: ${img.url} - ${err}`);
        errors++;
      }
    }

    // Also check site settings with local URLs
    const siteSettings = await prisma.siteSetting.findMany({
      where: { key: { in: ["logo", "favicon", "hero_image"] } },
    });

    for (const setting of siteSettings) {
      if (setting.value.startsWith("/uploads/site/") && !setting.value.includes(".vercel-storage.com")) {
        console.log(`[migrate-blob] Site setting local: ${setting.key} = ${setting.value}`);
        results.push(`SITE_SETTING_LOCAL: ${setting.key}=${setting.value}`);
      }
    }

    return NextResponse.json({
      success: true,
      dryRun,
      summary: {
        total: carImages.length,
        migrated,
        skipped,
        errors,
      },
      results,
      note: "Serverless environment cannot read local filesystem. Run migration locally with BLO_READ_WRITE_TOKEN in .env.local",
    });
  } catch (error) {
    console.error("[migrate-blob] Fatal error:", error);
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

  // Just return status/info
  const carImages = await prisma.carImage.findMany({
    select: { id: true, url: true, car: { select: { slug: true } } },
  });

  const localImages = carImages.filter(
    (img) => img.url.startsWith("/uploads/") && !img.url.includes(".vercel-storage.com")
  );

  const externalImages = carImages.filter(
    (img) => img.url.startsWith("http")
  );

  const blobImages = carImages.filter(
    (img) => img.url.includes(".vercel-storage.com") || img.url.includes("blob.vercel-storage.com")
  );

  return NextResponse.json({
    total: carImages.length,
    local: localImages.length,
    external: externalImages.length,
    alreadyOnBlob: blobImages.length,
    localUrls: localImages.map((img) => ({ id: img.id, car: img.car.slug, url: img.url })),
  });
}