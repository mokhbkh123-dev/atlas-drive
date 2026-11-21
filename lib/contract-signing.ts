import crypto from "node:crypto";
import type { ContractSignLink, SigningStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/activity";
import { nextContractNumber } from "@/lib/contract-number";
import { readSettings } from "@/lib/settings";
import {
  buildContractPdfInput,
  CONTRACT_PDF_INCLUDE,
} from "@/lib/contract-pdf-data";
import {
  renderContractPdf,
  type ContractPdfInput,
  type ContractPdfSignature,
} from "@/lib/contract-pdf";
import type { SessionUser } from "@/lib/auth";

/**
 * Remote electronic signature for rental agreements.
 *
 * The link token is 256 random bits. Only its SHA-256 is indexed; an encrypted
 * copy lets an authenticated admin copy the same link again. Signing is refused
 * unless the contract still awaits a signature and the PDF being signed is
 * byte-identical to the one presented (re-rendered with the pinned timestamp),
 * so a silent edit can never ride along with a signature.
 */

export const DEFAULT_LINK_TTL_HOURS = 168;

/** Rendered on the public page and stored verbatim with the signature. */
export const SIGN_CONSENT_FR =
  "Je certifie avoir lu et accepté le contrat de location ci-dessus et je consens à le signer électroniquement. " +
  "Je reconnais que ma signature manuscrite numérisée, associée à l'empreinte du document présenté et aux " +
  "données techniques enregistrées, vaut acceptation du contrat.";

const MAX_PNG_BYTES = 512_000;
const MAX_DATA_URL_CHARS = 720_000;
const MAX_UA_CHARS = 300;

type Meta = { ip: string | null; userAgent: string | null };

// --- crypto ----------------------------------------------------------------

function secret(): Buffer {
  const raw = process.env.SESSION_SECRET;
  if (!raw || raw.length < 16) {
    throw new Error("SESSION_SECRET must be set to use electronic signatures");
  }
  return crypto.createHash("sha256").update(`contract-signing:${raw}`).digest();
}

export function sha256(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/** Prisma `Bytes` columns want a plain Uint8Array backed by an ArrayBuffer. */
function dbBytes(buffer: Buffer): Uint8Array<ArrayBuffer> {
  return new Uint8Array(buffer);
}

function encryptToken(token: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", secret(), iv);
  const body = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    body.toString("base64url"),
  ].join(".");
}

function decryptToken(value: string | null): string | null {
  if (!value) return null;
  const [version, iv, tag, body] = value.split(".");
  if (version !== "v1" || !iv || !tag || !body) return null;
  try {
    const decipher = crypto.createDecipheriv(
      "aes-256-gcm",
      secret(),
      Buffer.from(iv, "base64url")
    );
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(body, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}

/** Irreversible pseudonym so the audit log can compare requests without keeping the IP. */
export function hashIp(ip: string | null): string | null {
  if (!ip) return null;
  return crypto.createHmac("sha256", secret()).update(ip).digest("hex");
}

export function requestMeta(headers: Headers): Meta {
  const forwarded = headers.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0]?.trim() || headers.get("x-real-ip") || null;
  const userAgent = (headers.get("user-agent") || "").slice(0, MAX_UA_CHARS) || null;
  return { ip: ip ? ip.slice(0, 64) : null, userAgent };
}

// --- link settings ---------------------------------------------------------

export async function signLinkTtlHours(): Promise<number> {
  const stored = await readSettings();
  const value = Number(stored.contract_link_ttl_hours);
  if (!Number.isFinite(value) || value < 1 || value > 720) {
    return DEFAULT_LINK_TTL_HOURS;
  }
  return Math.round(value);
}

// --- signature image -------------------------------------------------------

export type ParsedSignature = { png: Buffer; dataUrl: string };

/**
 * A drawn signature arrives as a PNG data URL from the canvas. Only PNG, a
 * sane size and a sane canvas dimension are accepted: anything else is not a
 * signature and is rejected before it reaches the database.
 */
export function parseSignaturePng(raw: unknown): ParsedSignature | null {
  if (typeof raw !== "string") return null;
  if (raw.length < 64 || raw.length > MAX_DATA_URL_CHARS) return null;
  const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(raw);
  if (!match) return null;
  const png = Buffer.from(match[1], "base64");
  if (png.length < 70 || png.length > MAX_PNG_BYTES) return null;
  const isPng =
    png[0] === 0x89 &&
    png[1] === 0x50 &&
    png[2] === 0x4e &&
    png[3] === 0x47 &&
    png[4] === 0x0d &&
    png[5] === 0x0a &&
    png[6] === 0x1a &&
    png[7] === 0x0a &&
    png.toString("ascii", 12, 16) === "IHDR";
  if (!isPng) return null;
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width < 40 || height < 20 || width > 2400 || height > 1600) return null;
  return { png, dataUrl: `data:image/png;base64,${png.toString("base64")}` };
}

// --- audit -----------------------------------------------------------------

type AuditEvent =
  | "LINK_CREATED"
  | "LINK_ROTATED"
  | "LINK_REVOKED"
  | "LINK_EXPIRED"
  | "PRESENTED"
  | "SIGNED"
  | "SIGN_REJECTED"
  | "NEW_VERSION";

async function audit(
  contractId: string,
  event: AuditEvent,
  actor: "ADMIN" | "CLIENT" | "SYSTEM",
  detail?: string | null,
  meta?: Meta
): Promise<void> {
  try {
    await prisma.contractAudit.create({
      data: {
        contractId,
        event,
        actor,
        detail: detail?.slice(0, 1000) ?? null,
        ipHash: hashIp(meta?.ip ?? null),
        userAgent: meta?.userAgent?.slice(0, MAX_UA_CHARS) ?? null,
      },
    });
  } catch (error) {
    console.error("contract audit failed:", error);
  }
}

// --- link lifecycle --------------------------------------------------------

export type SignLinkResult =
  | {
      ok: true;
      token: string;
      expiresAt: Date;
      presentedHash: string;
    }
  | { ok: false; code: "CONTRACT_NOT_FOUND" | "CONTRACT_SIGNED" | "CONTRACT_INACTIVE" };

function signerNameOf(contract: {
  customerName: string | null;
  customerFirstName: string | null;
  customerLastName: string | null;
  customer: { name: string | null } | null;
}): string {
  return (
    contract.customerName ||
    [contract.customerFirstName, contract.customerLastName].filter(Boolean).join(" ") ||
    contract.customer?.name ||
    ""
  ).trim();
}

/**
 * Create a fresh link (and the presented PDF snapshot). Any older live link is
 * revoked, so a link the admin lost track of stops working.
 */
export async function createSignLink(
  contractId: string,
  actor: SessionUser,
  meta?: Meta
): Promise<SignLinkResult> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract) return { ok: false, code: "CONTRACT_NOT_FOUND" };
  if (contract.signingStatus === "SIGNED" || contract.signatureData) {
    return { ok: false, code: "CONTRACT_SIGNED" };
  }
  if (contract.status === "CANCELLED" || contract.status === "ARCHIVED") {
    return { ok: false, code: "CONTRACT_INACTIVE" };
  }

  const now = new Date();
  const input = await buildContractPdfInput(contract);
  input.renderedAt = now;
  input.signature = null;
  const pdf = await renderContractPdf(input);
  const presentedHash = sha256(pdf);

  const previous = await prisma.contractSignLink.count({
    where: { contractId, revokedAt: null },
  });
  const ttlHours = await signLinkTtlHours();
  const expiresAt = new Date(now.getTime() + ttlHours * 3_600_000);
  const token = crypto.randomBytes(32).toString("base64url");

  await prisma.$transaction([
    prisma.contractDocument.deleteMany({ where: { contractId, kind: "PRESENTED" } }),
    prisma.contractDocument.create({
      data: { contractId, kind: "PRESENTED", hash: presentedHash, bytes: dbBytes(pdf), createdAt: now },
    }),
    prisma.contractSignLink.updateMany({
      where: { contractId, revokedAt: null },
      data: { revokedAt: now },
    }),
    prisma.contractSignLink.create({
      data: {
        contractId,
        tokenHash: sha256(token),
        tokenEnc: encryptToken(token),
        expiresAt,
        createdById: actor.id,
      },
    }),
    prisma.contract.update({
      where: { id: contractId },
      data: { presentedHash, signingStatus: "PENDING" },
    }),
  ]);

  await audit(
    contractId,
    previous ? "LINK_ROTATED" : "LINK_CREATED",
    "ADMIN",
    `Lien valable ${ttlHours} h, expire le ${expiresAt.toISOString()}`,
    meta
  );
  await logActivity(actor, {
    action: "contract.sign_link",
    entityType: "Contract",
    entityId: contractId,
    summary: `Lien de signature ${previous ? "régénéré" : "créé"} pour ${contract.number}`,
  });

  return { ok: true, token, expiresAt, presentedHash };
}

export type AdminLinkView = {
  token: string;
  expiresAt: Date;
  expired: boolean;
  signingStatus: SigningStatus;
};

/** Latest live link, with its token decrypted for the authenticated admin. */
export async function getAdminSignLink(contractId: string): Promise<AdminLinkView | null> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { signingStatus: true },
  });
  if (!contract) return null;
  const link = await prisma.contractSignLink.findFirst({
    where: { contractId, revokedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!link) return null;
  const token = decryptToken(link.tokenEnc);
  if (!token) return null;
  return {
    token,
    expiresAt: link.expiresAt,
    expired: link.expiresAt.getTime() <= Date.now(),
    signingStatus: contract.signingStatus,
  };
}

export async function revokeSignLink(
  contractId: string,
  actor: SessionUser,
  meta?: Meta
): Promise<{ ok: true } | { ok: false; code: "CONTRACT_NOT_FOUND" | "CONTRACT_SIGNED" | "NO_LINK" }> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    select: { number: true, signingStatus: true },
  });
  if (!contract) return { ok: false, code: "CONTRACT_NOT_FOUND" };
  if (contract.signingStatus === "SIGNED") return { ok: false, code: "CONTRACT_SIGNED" };

  const now = new Date();
  const revoked = await prisma.contractSignLink.updateMany({
    where: { contractId, revokedAt: null },
    data: { revokedAt: now },
  });
  if (revoked.count === 0) return { ok: false, code: "NO_LINK" };

  await prisma.contract.update({
    where: { id: contractId },
    data: { signingStatus: "REVOKED" },
  });
  await audit(contractId, "LINK_REVOKED", "ADMIN", "Lien révoqué par l'agence", meta);
  await logActivity(actor, {
    action: "contract.sign_revoke",
    entityType: "Contract",
    entityId: contractId,
    summary: `Lien de signature révoqué pour ${contract.number}`,
  });
  return { ok: true };
}

// --- public token resolution ----------------------------------------------

export type PendingSignView = {
  state: "pending";
  contractId: string;
  linkId: string;
  number: string;
  signerName: string;
  vehicle: string;
  startAt: Date;
  endAt: Date;
  expiresAt: Date;
  presentedHash: string;
  consentText: string;
};

export type PublicSignView =
  | PendingSignView
  | {
      state: "signed";
      number: string;
      signerName: string;
      vehicle: string;
      signedAt: Date;
      signedSource: string | null;
    }
  | { state: "expired"; number: string; expiresAt: Date }
  | { state: "revoked"; number: string }
  | { state: "invalid" };

type TokenResolution =
  | { state: "invalid" }
  | { state: "signed"; link: ContractSignLink; contractId: string }
  | { state: "expired" | "revoked"; link: ContractSignLink }
  | { state: "pending"; link: ContractSignLink; contractId: string };

/**
 * Look a token up by hash and settle its state. Expiry is written back the
 * first time an expired link is opened; signed contracts are never downgraded.
 */
export async function resolveSignToken(token: string): Promise<TokenResolution> {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return { state: "invalid" };
  }
  const link = await prisma.contractSignLink.findUnique({
    where: { tokenHash: sha256(token) },
    include: { contract: { select: { id: true, signingStatus: true } } },
  });
  if (!link) return { state: "invalid" };
  if (link.contract.signingStatus === "SIGNED") {
    return { state: "signed", link, contractId: link.contractId };
  }
  if (link.revokedAt) return { state: "revoked", link };
  if (link.expiresAt.getTime() <= Date.now()) {
    if (link.contract.signingStatus === "PENDING") {
      await prisma.contract.updateMany({
        where: { id: link.contractId, signingStatus: "PENDING" },
        data: { signingStatus: "EXPIRED" },
      });
      await audit(link.contractId, "LINK_EXPIRED", "SYSTEM", "Lien expiré avant signature");
    }
    return { state: "expired", link };
  }
  return { state: "pending", link, contractId: link.contractId };
}

function vehicleOf(contract: {
  carBrand: string | null;
  carModel: string | null;
  car: { brand: string | null; model: string | null; name: string | null };
}): string {
  return (
    [contract.carBrand || contract.car.brand, contract.carModel || contract.car.model]
      .filter(Boolean)
      .join(" ") || contract.car.name || ""
  );
}

/** What the public signing page may display — no licence, address or ID numbers. */
export async function loadPublicSignView(token: string): Promise<PublicSignView> {
  const resolved = await resolveSignToken(token);
  if (resolved.state === "invalid") return { state: "invalid" };

  const contract = await prisma.contract.findUnique({
    where: { id: resolved.link.contractId },
    include: {
      customer: { select: { name: true } },
      car: { select: { brand: true, model: true, name: true } },
    },
  });
  if (!contract) return { state: "invalid" };

  const number = contract.number;
  const signerName = signerNameOf(contract);
  const vehicle = vehicleOf(contract);

  if (resolved.state === "signed") {
    return {
      state: "signed",
      number,
      signerName,
      vehicle,
      signedAt: contract.signedAt ?? contract.updatedAt,
      signedSource: contract.signatureSource,
    };
  }
  if (resolved.state === "revoked") return { state: "revoked", number };
  if (resolved.state === "expired") {
    return { state: "expired", number, expiresAt: resolved.link.expiresAt };
  }
  return {
    state: "pending",
    contractId: contract.id,
    linkId: resolved.link.id,
    number,
    signerName,
    vehicle,
    startAt: contract.startAt,
    endAt: contract.endAt,
    expiresAt: resolved.link.expiresAt,
    presentedHash: contract.presentedHash ?? "",
    consentText: SIGN_CONSENT_FR,
  };
}

// --- signing ---------------------------------------------------------------

export type LinkSignResult =
  | {
      ok: true;
      number: string;
      signedAt: Date;
      signedDocumentHash: string;
    }
  | {
      ok: false;
      code:
        | "INVALID_TOKEN"
        | "ALREADY_SIGNED"
        | "EXPIRED"
        | "REVOKED"
        | "CONSENT_REQUIRED"
        | "INVALID_SIGNATURE"
        | "SIGNER_REQUIRED"
        | "PRESENTED_CHANGED"
        | "PRESENTED_MISSING";
    };

async function renderPresented(
  contract: Parameters<typeof buildContractPdfInput>[0],
  renderedAt: Date
): Promise<{ pdf: Buffer; input: ContractPdfInput }> {
  const input = await buildContractPdfInput(contract);
  input.renderedAt = renderedAt;
  input.signature = null;
  return { pdf: await renderContractPdf(input), input };
}

export async function signViaLink(
  token: string,
  payload: { consent?: unknown; signature?: unknown; fullName?: unknown },
  meta: Meta
): Promise<LinkSignResult> {
  const resolved = await resolveSignToken(token);
  if (resolved.state === "invalid") return { ok: false, code: "INVALID_TOKEN" };
  if (resolved.state === "signed") return { ok: false, code: "ALREADY_SIGNED" };
  if (resolved.state === "expired") return { ok: false, code: "EXPIRED" };
  if (resolved.state === "revoked") return { ok: false, code: "REVOKED" };
  if (resolved.state !== "pending") return { ok: false, code: "INVALID_TOKEN" };
  if (payload.consent !== SIGN_CONSENT_FR) return { ok: false, code: "CONSENT_REQUIRED" };

  const signature = parseSignaturePng(payload.signature);
  if (!signature) return { ok: false, code: "INVALID_SIGNATURE" };

  const contract = await prisma.contract.findUnique({
    where: { id: resolved.contractId },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract || contract.signingStatus !== "PENDING") {
    return { ok: false, code: "ALREADY_SIGNED" };
  }

  const typedName =
    typeof payload.fullName === "string" ? payload.fullName.trim().slice(0, 120) : "";
  const signerName = signerNameOf(contract) || typedName;
  if (!signerName) return { ok: false, code: "SIGNER_REQUIRED" };

  const presented = await prisma.contractDocument.findFirst({
    where: { contractId: contract.id, kind: "PRESENTED" },
    orderBy: { createdAt: "desc" },
  });
  if (!presented || !contract.presentedHash) {
    return { ok: false, code: "PRESENTED_MISSING" };
  }

  // Re-render with the snapshot's pinned timestamp: identical bytes prove that
  // no field changed between presentation and signature.
  const recheck = await renderPresented(contract, presented.createdAt);
  if (sha256(recheck.pdf) !== presented.hash) {
    await audit(
      contract.id,
      "SIGN_REJECTED",
      "CLIENT",
      "Empreinte du document présenté différente au moment de signer",
      meta
    );
    return { ok: false, code: "PRESENTED_CHANGED" };
  }

  const signedAt = new Date();
  const ipHash = hashIp(meta.ip);
  const signatureHash = sha256(signature.png);
  const signatureBlock: ContractPdfSignature = {
    png: signature.png,
    signerName,
    signedAt,
    source: "LINK",
    consentText: SIGN_CONSENT_FR,
    presentedHash: presented.hash,
    signatureHash,
    ipHash,
    userAgent: meta.userAgent,
  };
  const signedPdf = await renderContractPdf({ ...recheck.input, signature: signatureBlock });
  const signedDocumentHash = sha256(signedPdf);

  const claimed = await prisma.$transaction(async (tx) => {
    const claim = await tx.contract.updateMany({
      where: { id: contract.id, signingStatus: "PENDING" },
      data: {
        signingStatus: "SIGNED",
        signatureData: signature.dataUrl,
        signedByName: signerName,
        signedAt,
        signatureConsent: SIGN_CONSENT_FR,
        signatureSource: "LINK",
        signatureIpHash: ipHash,
        signatureUserAgent: meta.userAgent,
        signedDocumentHash,
      },
    });
    if (claim.count === 0) return false;
    await tx.contractDocument.deleteMany({ where: { contractId: contract.id, kind: "SIGNED" } });
    await tx.contractDocument.create({
      data: {
        contractId: contract.id,
        kind: "SIGNED",
        hash: signedDocumentHash,
        bytes: dbBytes(signedPdf),
        createdAt: signedAt,
      },
    });
    await tx.contractSignLink.updateMany({
      where: { contractId: contract.id, revokedAt: null },
      data: { revokedAt: signedAt },
    });
    return true;
  });
  if (!claimed) return { ok: false, code: "ALREADY_SIGNED" };

  await audit(
    contract.id,
    "SIGNED",
    "CLIENT",
    `Document présenté ${presented.hash}; signature ${signatureHash}`,
    meta
  );

  return { ok: true, number: contract.number, signedAt, signedDocumentHash };
}

export type AgencySignResult =
  | { ok: true; signedAt: Date; signedDocumentHash: string }
  | {
      ok: false;
      code: "CONTRACT_NOT_FOUND" | "CONTRACT_SIGNED" | "CONTRACT_INACTIVE" | "INVALID_SIGNATURE";
    };

/** Signature collected on the agency's own device, in front of the customer. */
export async function signInAgency(
  contractId: string,
  payload: { signedByName?: unknown; signatureData?: unknown },
  actor: SessionUser,
  meta: Meta
): Promise<AgencySignResult> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract) return { ok: false, code: "CONTRACT_NOT_FOUND" };
  if (contract.signingStatus === "SIGNED" || contract.signatureData) {
    return { ok: false, code: "CONTRACT_SIGNED" };
  }
  if (contract.status === "CANCELLED" || contract.status === "ARCHIVED") {
    return { ok: false, code: "CONTRACT_INACTIVE" };
  }

  const signature = parseSignaturePng(payload.signatureData);
  if (!signature) return { ok: false, code: "INVALID_SIGNATURE" };
  const typedName =
    typeof payload.signedByName === "string" ? payload.signedByName.trim().slice(0, 120) : "";
  const signerName = typedName || signerNameOf(contract);
  if (!signerName) return { ok: false, code: "INVALID_SIGNATURE" };

  const signedAt = new Date();
  const { pdf: basePdf, input } = await renderPresented(contract, signedAt);
  const presentedHash = sha256(basePdf);
  const signatureHash = sha256(signature.png);
  const ipHash = hashIp(meta.ip);
  const signatureBlock: ContractPdfSignature = {
    png: signature.png,
    signerName,
    signedAt,
    source: "AGENCY",
    consentText: SIGN_CONSENT_FR,
    presentedHash,
    signatureHash,
    ipHash,
    userAgent: meta.userAgent,
  };
  const signedPdf = await renderContractPdf({ ...input, signature: signatureBlock });
  const signedDocumentHash = sha256(signedPdf);

  const claimed = await prisma.$transaction(async (tx) => {
    const claim = await tx.contract.updateMany({
      where: { id: contractId, signingStatus: { not: "SIGNED" }, signatureData: null },
      data: {
        signingStatus: "SIGNED",
        signatureData: signature.dataUrl,
        signedByName: signerName,
        signedAt,
        signatureConsent: SIGN_CONSENT_FR,
        signatureSource: "AGENCY",
        signatureIpHash: ipHash,
        signatureUserAgent: meta.userAgent,
        presentedHash,
        signedDocumentHash,
      },
    });
    if (claim.count === 0) return false;
    await tx.contractDocument.deleteMany({ where: { contractId, kind: "PRESENTED" } });
    await tx.contractDocument.create({
      data: { contractId, kind: "PRESENTED", hash: presentedHash, bytes: dbBytes(basePdf), createdAt: signedAt },
    });
    await tx.contractDocument.deleteMany({ where: { contractId, kind: "SIGNED" } });
    await tx.contractDocument.create({
      data: { contractId, kind: "SIGNED", hash: signedDocumentHash, bytes: dbBytes(signedPdf), createdAt: signedAt },
    });
    await tx.contractSignLink.updateMany({
      where: { contractId, revokedAt: null },
      data: { revokedAt: signedAt },
    });
    return true;
  });
  if (!claimed) return { ok: false, code: "CONTRACT_SIGNED" };

  await audit(
    contractId,
    "SIGNED",
    "ADMIN",
    `Signature en agence — document ${presentedHash}; signature ${signatureHash}`,
    meta
  );
  await logActivity(actor, {
    action: "contract.signed",
    entityType: "Contract",
    entityId: contractId,
    summary: `Contrat ${contract.number} signé en agence`,
  });

  return { ok: true, signedAt, signedDocumentHash };
}

// --- documents -------------------------------------------------------------

export async function getStoredDocument(
  contractId: string,
  kind: "PRESENTED" | "SIGNED"
): Promise<{ bytes: Buffer; hash: string; createdAt: Date } | null> {
  const doc = await prisma.contractDocument.findFirst({
    where: { contractId, kind },
    orderBy: { createdAt: "desc" },
  });
  return doc ? { bytes: Buffer.from(doc.bytes), hash: doc.hash, createdAt: doc.createdAt } : null;
}

/**
 * The PDF the client is shown before signing. If no link ever generated a
 * snapshot, one is stored now so the page and the signed copy share the same
 * baseline.
 */
export async function ensurePresentedDocument(contractId: string): Promise<Buffer | null> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: CONTRACT_PDF_INCLUDE,
  });
  if (!contract) return null;
  const stored = await prisma.contractDocument.findFirst({
    where: { contractId, kind: "PRESENTED" },
    orderBy: { createdAt: "desc" },
  });
  if (stored) return Buffer.from(stored.bytes);

  const now = new Date();
  const { pdf } = await renderPresented(contract, now);
  const hash = sha256(pdf);
  await prisma.$transaction([
    prisma.contractDocument.create({
      data: { contractId, kind: "PRESENTED", hash, bytes: dbBytes(pdf), createdAt: now },
    }),
    prisma.contract.update({ where: { id: contractId }, data: { presentedHash: hash } }),
  ]);
  return pdf;
}

export async function markPresentedViewed(contractId: string, meta?: Meta): Promise<void> {
  const recent = await prisma.contractAudit.findFirst({
    where: {
      contractId,
      event: "PRESENTED",
      createdAt: { gte: new Date(Date.now() - 15 * 60_000) },
    },
    select: { id: true },
  });
  if (recent) return;
  await audit(contractId, "PRESENTED", "CLIENT", "Contrat consulté avant signature", meta);
}

// --- new version -----------------------------------------------------------

/**
 * A substantial change must not be slipped into a signed PDF: the signed
 * contract is archived as-is and a new DRAFT (new number, no signature) is
 * linked through `supersedesId`. The booking link is not copied because a
 * booking can only back one contract; the new version carries the snapshots.
 */
export async function createNewVersion(
  contractId: string,
  actor: SessionUser
): Promise<{ ok: true; id: string; number: string } | { ok: false; code: "CONTRACT_NOT_FOUND" | "CONTRACT_NOT_SIGNED" }> {
  const old = await prisma.contract.findUnique({ where: { id: contractId } });
  if (!old) return { ok: false, code: "CONTRACT_NOT_FOUND" };
  if (old.signingStatus !== "SIGNED") return { ok: false, code: "CONTRACT_NOT_SIGNED" };

  const number = await nextContractNumber();
  const created = await prisma.contract.create({
    data: {
      number,
      bookingId: null,
      customerId: old.customerId,
      carId: old.carId,
      startAt: old.startAt,
      endAt: old.endAt,
      dailyRate: old.dailyRate,
      total: old.total,
      deposit: old.deposit,
      pickupLocation: old.pickupLocation,
      returnLocation: old.returnLocation,
      status: "DRAFT",
      notes: old.notes,
      createdById: actor.id,
      customerName: old.customerName,
      customerFirstName: old.customerFirstName,
      customerLastName: old.customerLastName,
      customerPhone: old.customerPhone,
      customerEmail: old.customerEmail,
      customerAddress: old.customerAddress,
      customerBirthDate: old.customerBirthDate,
      customerCin: old.customerCin,
      customerCinIssuedAt: old.customerCinIssuedAt,
      customerLicense: old.customerLicense,
      customerLicenseAt: old.customerLicenseAt,
      secondDriverName: old.secondDriverName,
      secondDriverLicense: old.secondDriverLicense,
      secondDriverLicenseAt: old.secondDriverLicenseAt,
      secondDriverLicensePlace: old.secondDriverLicensePlace,
      carBrand: old.carBrand,
      carModel: old.carModel,
      carPlate: old.carPlate,
      carCategory: old.carCategory,
      carFuel: old.carFuel,
      fuelLevel: old.fuelLevel,
      equipment: old.equipment,
      kmStart: old.kmStart,
      kmReturn: old.kmReturn,
      observations: old.observations,
      damages: old.damages,
      insuranceAllRisk: old.insuranceAllRisk,
      insurancePassengers: old.insurancePassengers,
      checkNumber: old.checkNumber,
      paymentNote: old.paymentNote,
      signingStatus: "NOT_SENT",
      supersedesId: old.id,
    },
    select: { id: true, number: true },
  });

  await prisma.contract.update({
    where: { id: old.id },
    data: { status: "ARCHIVED", archivedAt: new Date() },
  });
  await audit(old.id, "NEW_VERSION", "ADMIN", `Nouvelle version ${created.number} (${created.id})`);
  await audit(created.id, "NEW_VERSION", "ADMIN", `Remplace ${old.number} (${old.id})`);
  await logActivity(actor, {
    action: "contract.new_version",
    entityType: "Contract",
    entityId: created.id,
    summary: `Nouvelle version ${created.number} créée depuis ${old.number}`,
  });

  return { ok: true, ...created };
}

// --- display ---------------------------------------------------------------

/** PENDING with an elapsed link reads as EXPIRED in the admin lists. */
export function effectiveSigningStatus(
  status: SigningStatus,
  latestLink?: { expiresAt: Date; revokedAt: Date | null } | null
): SigningStatus {
  if (
    status === "PENDING" &&
    latestLink &&
    !latestLink.revokedAt &&
    latestLink.expiresAt.getTime() <= Date.now()
  ) {
    return "EXPIRED";
  }
  return status;
}
