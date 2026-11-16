import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

/**
 * Upload storage for admin-managed images.
 *
 * Everything lands under `public/uploads/<kind>/` with a random, extension-less
 * guessable name, so a vehicle photo is reachable by URL but cannot be enumerated
 * or overwritten through the filename. Only public marketing assets live here —
 * customer documents must never use this helper, they need an authenticated read
 * path.
 */

export const UPLOAD_KINDS = {
  car: { dir: "cars", maxBytes: 5 * 1024 * 1024 },
  site: { dir: "site", maxBytes: 2 * 1024 * 1024 },
} as const;

export type UploadKind = keyof typeof UPLOAD_KINDS;

export function isUploadKind(value: unknown): value is UploadKind {
  return typeof value === "string" && value in UPLOAD_KINDS;
}

export type UploadResult =
  | { ok: true; url: string; bytes: number }
  | { ok: false; code: string; message: string };

type Signature = { mime: string; ext: string; test: (b: Buffer) => boolean };

// The declared Content-Type is attacker-controlled, so the bytes decide.
const SIGNATURES: Signature[] = [
  {
    mime: "image/jpeg",
    ext: "jpg",
    test: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: "image/png",
    ext: "png",
    test: (b) =>
      b.length > 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  {
    mime: "image/webp",
    ext: "webp",
    test: (b) =>
      b.length > 12 &&
      b.subarray(0, 4).toString("ascii") === "RIFF" &&
      b.subarray(8, 12).toString("ascii") === "WEBP",
  },
];

function detect(buffer: Buffer): Signature | null {
  return SIGNATURES.find((signature) => signature.test(buffer)) ?? null;
}

function fail(code: string, message: string): UploadResult {
  return { ok: false, code, message };
}

/**
 * Validate one image and write it to disk. `data` is the raw file body,
 * `declaredType` the MIME the browser claimed — kept only for the error message.
 */
export async function saveUploadedImage(
  kind: UploadKind,
  data: Buffer,
  declaredType: string
): Promise<UploadResult> {
  const config = UPLOAD_KINDS[kind];

  if (data.length === 0) return fail("EMPTY_FILE", "Le fichier est vide");
  if (data.length > config.maxBytes) {
    const limit = Math.round(config.maxBytes / (1024 * 1024));
    return fail("TOO_LARGE", `Image trop volumineuse (${limit} Mo maximum)`);
  }

  const signature = detect(data);
  if (!signature) {
    return fail(
      "UNSUPPORTED_TYPE",
      `Format non supporté (${declaredType || "inconnu"}). Utilisez JPEG, PNG ou WebP.`
    );
  }

  const root = path.join(process.cwd(), "public", "uploads");
  const dir = path.resolve(root, config.dir);
  // Belt and braces: the kind is whitelisted above, but the write target must
  // never escape public/uploads even if a caller passes something else.
  if (!dir.startsWith(path.resolve(root) + path.sep)) {
    return fail("BAD_PATH", "Destination d'upload invalide");
  }

  const name = `${randomUUID()}.${signature.ext}`;
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), data);
  } catch (error) {
    console.error("Upload write failed:", error);
    return fail("WRITE_FAILED", "Impossible d'enregistrer le fichier");
  }

  return { ok: true, url: `/uploads/${config.dir}/${name}`, bytes: data.length };
}
