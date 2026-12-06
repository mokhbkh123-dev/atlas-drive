"use server";

import { put, del, list, head } from "@vercel/blob";

export const BLOB_FOLDERS = {
  car: "cars",
  site: "site",
} as const;

export type BlobFolder = keyof typeof BLOB_FOLDERS;

export interface BlobUploadResult {
  ok: true;
  url: string;
  pathname: string;
  size?: number;
  contentType: string;
}

export interface BlobErrorResult {
  ok: false;
  code: string;
  message: string;
}

export type BlobResult = BlobUploadResult | BlobErrorResult;

function fail(code: string, message: string): BlobErrorResult {
  return { ok: false, code, message };
}

function detectMime(buffer: Buffer): string | null {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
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
    return "image/png";
  }
  if (
    buffer.length > 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

const MAX_SIZES: Record<BlobFolder, number> = {
  car: 5 * 1024 * 1024,
  site: 2 * 1024 * 1024,
};

function randomName(ext: string): string {
  return `${crypto.randomUUID()}.${ext}`;
}

/**
 * Get the blob token from environment (supports both BLO_ and BLOB_ prefixes)
 */
function getBlobToken(): string {
  const token = process.env.BLO_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error("Blob token not configured. Set BLO_READ_WRITE_TOKEN or BLOB_READ_WRITE_TOKEN.");
  }
  return token;
}

/**
 * Get the blob store ID from environment
 */
function getBlobStoreId(): string | undefined {
  return process.env.BLO_STORE_ID || process.env.BLOB_STORE_ID;
}

/**
 * Upload an image to Vercel Blob. Returns a permanent public URL.
 * The URL is stable and survives deployments.
 */
export async function uploadToBlob(
  folder: BlobFolder,
  data: Buffer,
  declaredType: string
): Promise<BlobResult> {
  if (data.length === 0) return fail("EMPTY_FILE", "Le fichier est vide");

  const maxBytes = MAX_SIZES[folder];
  if (data.length > maxBytes) {
    const limit = Math.round(maxBytes / (1024 * 1024));
    return fail("TOO_LARGE", `Image trop volumineuse (${limit} Mo maximum)`);
  }

  const mime = detectMime(data);
  if (!mime) {
    return fail(
      "UNSUPPORTED_TYPE",
      `Format non supporté (${declaredType || "inconnu"}). Utilisez JPEG, PNG ou WebP.`
    );
  }

  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
  const pathname = `${BLOB_FOLDERS[folder]}/${randomName(ext)}`;

  try {
    const token = getBlobToken();
    const storeId = getBlobStoreId();
    
    const blob = await put(pathname, data, {
      access: "public",
      addRandomSuffix: false,
      contentType: mime,
      token,
      ...(storeId ? { storeId } : {}),
    });

    return {
      ok: true,
      url: blob.url,
      pathname: blob.pathname,
      contentType: mime,
    };
  } catch (error) {
    console.error("Blob upload failed:", error);
    return fail("UPLOAD_FAILED", "Impossible d'enregistrer le fichier sur le stockage cloud");
  }
}

/**
 * Delete a blob by its pathname (returned by uploadToBlob).
 */
export async function deleteFromBlob(pathname: string): Promise<void> {
  try {
    const token = getBlobToken();
    const storeId = getBlobStoreId();
    await del(pathname, { token, ...(storeId ? { storeId } : {}) });
  } catch (error) {
    console.error("Blob delete failed:", error);
  }
}

/**
 * Delete multiple blobs by their URLs.
 */
export async function deleteBlobsByUrls(urls: string[]): Promise<void> {
  try {
    const token = getBlobToken();
    const storeId = getBlobStoreId();
    await del(urls, { token, ...(storeId ? { storeId } : {}) });
  } catch (error) {
    console.error("Blob bulk delete failed:", error);
  }
}

/**
 * List all blobs in a folder (for debugging/migration).
 */
export async function listBlobs(folder?: BlobFolder): Promise<Array<{ url: string; pathname: string; size?: number }>> {
  try {
    const token = getBlobToken();
    const storeId = getBlobStoreId();
    const prefix = folder ? `${BLOB_FOLDERS[folder]}/` : undefined;
    const { blobs } = await list({ prefix, token, ...(storeId ? { storeId } : {}) });
    return blobs.map((b) => ({ url: b.url, pathname: b.pathname, size: b.size }));
  } catch (error) {
    console.error("Blob list failed:", error);
    return [];
  }
}

/**
 * Check if a blob exists.
 */
export async function blobExists(pathname: string): Promise<boolean> {
  try {
    const token = getBlobToken();
    const storeId = getBlobStoreId();
    await head(pathname, { token, ...(storeId ? { storeId } : {}) });
    return true;
  } catch {
    return false;
  }
}

/**
 * Migrate a local file to Vercel Blob.
 * Returns the new public URL or null on failure.
 */
export async function migrateLocalToBlob(
  folder: BlobFolder,
  localPath: string,
  declaredType: string
): Promise<string | null> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");

  try {
    const data = await fs.readFile(localPath);
    const result = await uploadToBlob(folder, data, declaredType);
    if (result.ok) {
      return result.url;
    }
    console.error("Migration failed for", localPath, result.message);
    return null;
  } catch (error) {
    console.error("Migration read failed for", localPath, error);
    return null;
  }
}