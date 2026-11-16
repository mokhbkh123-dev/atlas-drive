import { NextRequest, NextResponse } from "next/server";

import { apiAuth, can } from "@/lib/rbac";
import { rateLimit } from "@/lib/ratelimit";
import { isUploadKind, saveUploadedImage, UPLOAD_KINDS, type UploadKind } from "@/lib/uploads";
import type { ModuleId } from "@/lib/access";

/** Which admin module is allowed to write into each upload folder. */
const KIND_MODULE: Record<UploadKind, ModuleId> = {
  car: "fleet",
  site: "settings",
};

function badRequest(code: string, message: string) {
  return NextResponse.json({ error: message, code }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const kindParam = form?.get("kind");
  const kind: UploadKind = isUploadKind(kindParam) ? kindParam : "car";

  // Authorize by destination folder before touching the file body.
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
    return badRequest("NO_FILE", "Aucun fichier recu");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await saveUploadedImage(kind, buffer, file.type);
  if (!result.ok) {
    return NextResponse.json({ error: result.message, code: result.code }, { status: 400 });
  }

  return NextResponse.json(
    { success: true, url: result.url, bytes: result.bytes },
    { status: 201 }
  );
}

/** Lets the form advertise the real cap instead of guessing one. */
export async function GET() {
  const auth = await apiAuth("fleet");
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    kinds: Object.entries(UPLOAD_KINDS).map(([kind, config]) => ({
      kind,
      maxBytes: config.maxBytes,
      canUpload: can(auth.user.role, KIND_MODULE[kind as UploadKind]),
    })),
  });
}
