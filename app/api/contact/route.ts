import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/ratelimit";

const CONTACT_REQUESTS_PER_WINDOW = 5;
const CONTACT_WINDOW_MS = 15 * 60 * 1000;

const FIELD_LIMITS = {
  name: 120,
  email: 160,
  phone: 32,
  subject: 160,
  message: 4000,
} as const;

const asText = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limit = rateLimit(`contact:${ip}`, CONTACT_REQUESTS_PER_WINDOW, CONTACT_WINDOW_MS);
    if (!limit.ok) {
      return NextResponse.json(
        { code: "RATE_LIMITED", error: "Trop de messages envoyés. Veuillez réessayer plus tard." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }
  }

  const parsed: unknown = await req.json().catch(() => null);
  if (!parsed || typeof parsed !== "object") {
    return NextResponse.json({ code: "INVALID_BODY", error: "Requête invalide" }, { status: 400 });
  }
  const body = parsed as Record<string, unknown>;

  const name = asText(body.name);
  const email = asText(body.email);
  const phone = asText(body.phone);
  const subject = asText(body.subject) || "Contact";
  const message = asText(body.message);

  if (!name || !email || !message) {
    return NextResponse.json(
      { code: "REQUIRED_FIELDS", error: "Nom, e-mail et message sont obligatoires" },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ code: "INVALID_EMAIL", error: "Adresse e-mail invalide" }, { status: 400 });
  }
  if (
    name.length > FIELD_LIMITS.name ||
    email.length > FIELD_LIMITS.email ||
    phone.length > FIELD_LIMITS.phone ||
    subject.length > FIELD_LIMITS.subject ||
    message.length > FIELD_LIMITS.message
  ) {
    return NextResponse.json({ code: "FIELD_TOO_LONG", error: "Un champ dépasse la longueur autorisée" }, { status: 400 });
  }

  const created = await prisma.message.create({
    data: { name, email, phone: phone || null, subject, body: message },
    select: { id: true },
  });

  return NextResponse.json({ id: created.id }, { status: 201 });
}
