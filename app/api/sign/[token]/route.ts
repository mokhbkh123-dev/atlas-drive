import { NextRequest, NextResponse } from "next/server";

import { rateLimit } from "@/lib/ratelimit";
import { SIGN_SECURITY_HEADERS, httpsBlocked } from "@/lib/sign-request";
import { requestMeta, sha256, signViaLink } from "@/lib/contract-signing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(code: string, status: number, message: string, extraHeaders?: HeadersInit) {
  return NextResponse.json(
    { error: message, code },
    { status, headers: { ...SIGN_SECURITY_HEADERS, ...extraHeaders } }
  );
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  if (httpsBlocked(req)) {
    return jsonError("HTTPS_REQUIRED", 403, "Cette page exige une connexion sécurisée HTTPS.");
  }

  const { token } = await params;
  const meta = requestMeta(req.headers);
  const ipKey = `sign-submit:${meta.ip ?? "unknown"}`;
  const tokenKey = `sign-token:${sha256(token).slice(0, 24)}`;

  const ipLimit = rateLimit(ipKey, 20, 10 * 60_000);
  if (!ipLimit.ok) {
    return jsonError("RATE_LIMITED", 429, "Trop de tentatives. Réessayez dans quelques minutes.", {
      "Retry-After": String(ipLimit.retryAfterSec),
    });
  }
  const tokenLimit = rateLimit(tokenKey, 8, 10 * 60_000);
  if (!tokenLimit.ok) {
    return jsonError("RATE_LIMITED", 429, "Trop de tentatives sur ce lien.", {
      "Retry-After": String(tokenLimit.retryAfterSec),
    });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return jsonError("REQUIRED_FIELDS", 400, "Requête invalide.");
  }

  const result = await signViaLink(
    token,
    {
      consent: (body as { consent?: unknown }).consent,
      signature: (body as { signature?: unknown }).signature,
      fullName: (body as { fullName?: unknown }).fullName,
    },
    meta
  );

  if (result.ok) {
    return NextResponse.json(
      {
        success: true,
        number: result.number,
        signedAt: result.signedAt,
        signedDocumentHash: result.signedDocumentHash,
      },
      { headers: SIGN_SECURITY_HEADERS }
    );
  }

  switch (result.code) {
    case "INVALID_TOKEN":
      return jsonError(result.code, 404, "Lien de signature introuvable.");
    case "ALREADY_SIGNED":
      return jsonError(result.code, 409, "Ce contrat a déjà été signé.");
    case "EXPIRED":
      return jsonError(result.code, 410, "Ce lien de signature a expiré.");
    case "REVOKED":
      return jsonError(result.code, 410, "Ce lien de signature a été révoqué.");
    case "CONSENT_REQUIRED":
      return jsonError(result.code, 400, "Le consentement explicite est obligatoire.");
    case "SIGNER_REQUIRED":
      return jsonError(result.code, 400, "Le nom du signataire est requis.");
    case "PRESENTED_CHANGED":
      return jsonError(
        result.code,
        409,
        "Le contrat a changé depuis sa présentation. Demandez un nouveau lien à l'agence."
      );
    case "PRESENTED_MISSING":
      return jsonError(
        result.code,
        409,
        "La version présentée du contrat est indisponible. Demandez un nouveau lien à l'agence."
      );
    default:
      return jsonError("INVALID_SIGNATURE", 400, "La signature est invalide. Recommencez.");
  }
}
