import { NextRequest, NextResponse } from "next/server";

import { apiAuth, can } from "@/lib/rbac";
import { rateLimit } from "@/lib/ratelimit";
import { uploadToBlob, BLOB_FOLDERS, type BlobFolder } from "@/lib/blob";
import type { ModuleId } from "@/lib/access";

const KIND_MODULE: Record<string, ModuleId> = {
  car: "fleet",
  site: "settings",
};

function badRequest(code: string, message: string) {
  return NextResponse.json({ error: message, code }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const kindParam = form?.get("kind");
  const kind: BlobFolder = (kindParam === "car" || kindParam === "site") ? kindParam : "car";

  const auth = await apiAuth(KIND_MODULE[kind]);
  if (!auth.ok) return auth.response;

  const limit = rateLimit(`upload:${auth.user.id}`, 60, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Trop d'envois. Réessayez dans quelques minutes.", code: "RATE_LIMITED" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const file = form?.get("file");
  if (!(file instanceof File)) {
    return badRequest("NO_FILE", "Aucun fichier reçu");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await uploadToBlob(kind, buffer, file.type);
  if (!result.ok) {
    return NextResponse.json({ error: result.message, code: result.code }, { status: 400 });
  }

  return NextResponse.json(
    { success: true, url: result.url, bytes: result.size },
    { status: 201 }
  );
}

export async function GET() {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    kinds: {
      car: { maxBytes: 5 * 1024 * 1024, canUpload: can(auth.user.role, "fleet") },
      site: { maxBytes: 2 * 1024 * 1024, canUpload: can(auth.user.role, "settings") },
    },
  });
}
