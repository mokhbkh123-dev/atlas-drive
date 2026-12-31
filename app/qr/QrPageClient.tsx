"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  Car,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  ThumbsUp,
  UserPlus,
} from "lucide-react";

import {
  buildVCard,
  buttonHasTarget,
  QR_BUTTON_LABELS,
  QR_PAGE_STRINGS,
  SMART_QR_LOCALES,
  whatsappNumber,
  type SmartQrButtonKey,
  type SmartQrConfig,
  type SmartQrLocale,
} from "@/lib/smart-qr-types";

const ICONS: Record<SmartQrButtonKey, typeof Phone> = {
  book: Car,
  call: Phone,
  whatsapp: MessageCircle,
  instagram: Camera,
  facebook: ThumbsUp,
  website: Globe,
  location: MapPin,
  saveContact: UserPlus,
};

function secondaryHref(config: SmartQrConfig, key: SmartQrButtonKey, wa: string): string | null {
  switch (key) {
    case "call":
      return config.phone ? `tel:${config.phone.replace(/[^0-9+]/g, "")}` : null;
    case "whatsapp":
      return wa ? `https://wa.me/${wa}` : null;
    case "instagram":
      return config.instagram || null;
    case "facebook":
      return config.facebook || null;
    case "website":
      return config.website || null;
    case "location":
      return config.mapsUrl || null;
    case "saveContact":
      return "#";
    default:
      return null;
  }
}

/**
 * The /qr digital card, and — with `embedded` — the live preview shown in the
 * admin editor. All colors, links, order and texts come from the published
 * Smart QR configuration, so the preview matches the public page.
 */
export default function QrPageClient({
  config,
  initialLang = "fr",
  embedded = false,
}: {
  config: SmartQrConfig;
  initialLang?: SmartQrLocale;
  embedded?: boolean;
}) {
  const [lang, setLang] = useState<SmartQrLocale>(initialLang);

  // One visit counter per browser session (45 min window) — never blocks the page.
  useEffect(() => {
    if (embedded) return;
    try {
      const key = "atlas-qr-visit-v1";
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last < 45 * 60 * 1000) return;
      sessionStorage.setItem(key, String(Date.now()));
      fetch("/api/qr/track", { method: "POST", keepalive: true }).catch(() => {});
    } catch {
      // private browsing — statistics stay available for everyone else
    }
  }, [embedded]);

  const c = config.colors;
  const meta = QR_PAGE_STRINGS[lang];
  const labels = QR_BUTTON_LABELS[lang];
  const welcome = config.welcome[lang] || "";
  const wa = whatsappNumber(config);

  const active = config.buttons.filter((b) => b.enabled && buttonHasTarget(config, b.key)).map((b) => b.key);
  const bookKey = active.find((k) => k === "book");
  const rest = active.filter((k) => k !== "book");

  function recordClick(key: SmartQrButtonKey) {
    if (embedded) return;
    // keepalive so the booking navigation (same tab) still ships the request.
    fetch("/api/qr/click", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ button: key }),
    }).catch(() => {});
  }

  function downloadVCard(key: SmartQrButtonKey, e: React.MouseEvent) {
    e.preventDefault();
    recordClick(key);
    const blob = new Blob([buildVCard(config)], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.brandName.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "contact"}.vcf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const font =
    lang === "ar" ? "var(--font-qr-arabic), system-ui, sans-serif" : "var(--font-qr-poppins), system-ui, sans-serif";
  const scope = `qr-${embedded ? "e" : "p"}`;

  const css = `
    .${scope}-root { max-width: 420px; margin: 0 auto; padding: ${embedded ? "16px" : "28px 18px"}; }
    .${scope}-lang { display: flex; gap: 6px; }
    .${scope}-lang button { font: 600 11px/1 inherit; letter-spacing: .04em; padding: 5px 9px; border-radius: 999px; border: 1px solid ${c.accent}33; background: transparent; color: ${c.text}; cursor: pointer; }
    .${scope}-lang button.on { background: ${c.accent}; color: ${c.accentText}; border-color: ${c.accent}; }
    .${scope}-logo { background: #fff; border-radius: 10px; padding: 8px 12px; }
    .${scope}-logo img { display: block; height: ${embedded ? 34 : 44}px; width: auto; }
    .${scope}-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; }
    .${scope}-btn { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 10px; text-decoration: none; color: inherit; border-radius: 14px; background: ${c.surface}; border: 1px solid ${c.accent}26; font: 500 13px/1.25 inherit; cursor: pointer; transition: transform .12s, border-color .12s; }
    .${scope}-btn:hover { transform: translateY(-1px); border-color: ${c.accent}; }
    .${scope}-btn svg { width: 22px; height: 22px; color: ${c.accent}; }
    .${scope}-primary { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; padding: 15px; border: none; border-radius: 14px; background: ${c.accent}; color: ${c.accentText}; font: 700 15px/1 inherit; cursor: pointer; text-decoration: none; transition: filter .12s; }
    .${scope}-primary:hover { filter: brightness(1.05); }
    .${scope}-primary svg { width: 20px; height: 20px; }
    .${scope}-welcome { text-align: center; }
    .${scope}-welcome p { margin: 6px 0; font: 400 14px/1.6 inherit; opacity: .92; }
    .${scope}-welcome p:first-child { margin: 0 0 10px; font: 700 17px/1.4 inherit; color: ${c.accent}; opacity: 1; }
    .${scope}-welcome p:last-child { margin: 10px 0 0; font: 600 13px/1.5 inherit; color: ${c.accent}; opacity: 1; }
  `;

  return (
    <div
      dir={meta.dir}
      style={{
        background: c.background,
        color: c.text,
        fontFamily: font,
        minHeight: embedded ? "620px" : "100dvh",
        width: "100%",
      }}
    >
      <style>{css}</style>
      <div className={`${scope}-root`}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: embedded ? "12px" : "18px" }}>
          <div className={`${scope}-lang`} style={{ alignSelf: "flex-end" }}>
            {SMART_QR_LOCALES.map((l) => (
              <button key={l} type="button" className={l === lang ? "on" : undefined} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {config.logoUrl ? (
            <div className={`${scope}-logo`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={config.logoUrl} alt={config.brandName} />
            </div>
          ) : null}

          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: embedded ? "20px" : "24px", fontWeight: 700, letterSpacing: "-0.01em" }}>
              {config.brandName}
            </div>
          </div>

          {bookKey ? (
            <a
              className={`${scope}-primary`}
              href={config.bookingUrl}
              target={embedded ? undefined : "_self"}
              rel={embedded ? undefined : "noopener"}
              onClick={() => recordClick("book")}
            >
              <Car aria-hidden />
              <span>{labels.book}</span>
            </a>
          ) : null}

          <div className={`${scope}-grid`}>
            {rest.map((key) => {
              const Icon = ICONS[key];
              const href = secondaryHref(config, key, wa);
              if (!href) return null;
              return (
                <a
                  key={key}
                  className={`${scope}-btn`}
                  href={href}
                  target={key === "saveContact" ? undefined : "_blank"}
                  rel={key === "saveContact" ? undefined : "noopener"}
                  onClick={key === "saveContact" ? (e) => downloadVCard(key, e) : () => recordClick(key)}
                >
                  <Icon aria-hidden />
                  <span>{labels[key]}</span>
                </a>
              );
            })}
          </div>

          {welcome ? (
            <div className={`${scope}-welcome`}>
              {welcome.split(/\n{2,}/).map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
