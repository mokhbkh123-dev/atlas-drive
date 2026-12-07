"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileBadge,
  FilePlus2,
  Link2,
  Loader2,
  MessageCircle,
  ShieldOff,
} from "lucide-react";

import { Badge, Button, Card, type BadgeTone } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";
import { formatDateTime } from "@/lib/utils";

type AdminLink = {
  url: string;
  expiresAt: string;
  expired: boolean;
  signingStatus: string;
};

const TONES: Record<string, BadgeTone> = {
  NOT_SENT: "neutral",
  PENDING: "warning",
  SIGNED: "success",
  EXPIRED: "danger",
  REVOKED: "danger",
};

export default function SigningPanel({
  lang,
  contractId,
  number,
  contractStatus,
  signingStatus,
  signedAt,
  signedDocumentHash,
  signatureSource,
  clientName,
  clientPhone,
}: {
  lang: Locale;
  contractId: string;
  number: string;
  contractStatus: string;
  signingStatus: string;
  signedAt: string | null;
  signedDocumentHash: string | null;
  signatureSource: string | null;
  clientName: string;
  clientPhone: string | null;
}) {
  const dict = getDict(lang);
  const t = dict.contracts.signing;
  const router = useRouter();
  const [link, setLink] = useState<AdminLink | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    void fetch(`/api/admin/contracts/${contractId}/sign-link`)
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as { link?: AdminLink | null } | null;
        if (active && res.ok) setLink(data?.link ?? null);
      })
      .catch(() => {
        // A missing link is the normal state before the first send.
      });
    return () => {
      active = false;
    };
  }, [contractId]);

  const inactive = contractStatus === "CANCELLED" || contractStatus === "ARCHIVED";
  const signed = signingStatus === "SIGNED";

  async function generate() {
    setBusy("generate");
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/contracts/${contractId}/sign-link`, { method: "POST" });
      const data = (await res.json().catch(() => null)) as
        | { link?: AdminLink; error?: string; code?: string }
        | null;
      if (res.ok && data?.link) {
        setLink(data.link);
        setMessage({ tone: "ok", text: t.linkReady });
        router.refresh();
      } else {
        setMessage({ tone: "error", text: data?.error || t.linkError });
      }
    } catch {
      setMessage({ tone: "error", text: t.linkError });
    } finally {
      setBusy(null);
    }
  }

  async function revoke() {
    setBusy("revoke");
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/contracts/${contractId}/sign-link`, { method: "DELETE" });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (res.ok) {
        setLink(null);
        setMessage({ tone: "ok", text: t.revoked });
        router.refresh();
      } else {
        setMessage({ tone: "error", text: data?.error || t.revokeError });
      }
    } catch {
      setMessage({ tone: "error", text: t.revokeError });
    } finally {
      setBusy(null);
    }
  }

  async function newVersion() {
    setBusy("version");
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/contracts/${contractId}/new-version`, { method: "POST" });
      const data = (await res.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (res.ok && data?.id) {
        router.push(`/${lang}/admin/contracts/${data.id}`);
      } else {
        setMessage({ tone: "error", text: data?.error || t.versionError });
      }
    } catch {
      setMessage({ tone: "error", text: t.versionError });
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setMessage({ tone: "ok", text: t.copied });
    } catch {
      window.prompt(t.copyManually, link.url);
    }
  }

  function whatsapp() {
    if (!link) return;
    const digits = (clientPhone || "").replace(/[^0-9]/g, "");
    const target = digits.length >= 6 && digits.length <= 15 ? `https://wa.me/${digits}` : "https://wa.me/";
    const text = `${t.whatsappMessage.replace("{number}", number).replace("{name}", clientName || "")} ${link.url}`;
    window.open(`${target}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Card className="p-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link2 className="h-4 w-4 text-admin-gold-ink" aria-hidden />
          <h2 className="text-sm font-semibold text-admin-ink">{t.title}</h2>
          <Badge tone={TONES[signingStatus] ?? "neutral"}>
            {(t.statuses as Record<string, string>)[signingStatus] ?? signingStatus}
          </Badge>
        </div>
        {signed && signedAt ? (
          <span className="text-[11px] text-admin-muted">
            {t.signedOn} {formatDateTime(signedAt, lang)}
            {signatureSource ? ` · ${signatureSource === "LINK" ? t.viaLink : t.viaAgency}` : ""}
          </span>
        ) : link ? (
          <span className="text-[11px] text-admin-muted">
            {link.expired ? t.linkExpiredOn : t.linkExpiresOn} {formatDateTime(link.expiresAt, lang)}
          </span>
        ) : null}
      </div>

      {signed ? (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/admin/contracts/${contractId}/pdf`}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-admin-ink px-3 text-xs font-semibold text-admin-surface transition-opacity hover:opacity-85"
            >
              <Download className="h-4 w-4" aria-hidden />
              {t.downloadSigned}
            </a>
            <a
              href={`/api/admin/contracts/${contractId}/pdf?certificate=1`}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-admin-border-strong px-3 text-xs font-semibold text-admin-ink transition-colors hover:border-admin-gold-dark"
            >
              <FileBadge className="h-4 w-4" aria-hidden />
              {t.downloadCertificate}
            </a>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={busy !== null}
              onClick={() => void newVersion()}
            >
              {busy === "version" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden />
              )}
              {t.newVersion}
            </Button>
          </div>
          <p className="flex items-start gap-1.5 text-[11px] leading-5 text-admin-muted-2">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-admin-success-ink" aria-hidden />
            {t.signedLocked}
          </p>
          {signedDocumentHash ? (
            <p className="break-all font-mono text-[10px] text-admin-muted-2" dir="ltr">
              SHA-256 · {signedDocumentHash}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {link ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                readOnly
                value={link.url}
                dir="ltr"
                aria-label={t.title}
                onFocus={(event) => event.currentTarget.select()}
                className="min-w-0 flex-1 rounded-lg border border-admin-border-strong bg-admin-surface-elevated px-3 py-2 font-mono text-[11px] text-admin-ink focus:border-admin-gold-dark focus:outline-none focus:ring-2 focus:ring-admin-gold-dark"
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => void copy()}>
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                  {t.copyLink}
                </Button>
                <Button type="button" size="sm" variant="primary" onClick={whatsapp}>
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                  {t.whatsapp}
                </Button>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-admin-border-strong px-2.5 text-[11px] font-semibold text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  {t.viewPage}
                </a>
              </div>
            </div>
          ) : (
            <p className="text-xs leading-5 text-admin-muted">{t.notSentHint}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={busy !== null || inactive}
              onClick={() => void generate()}
            >
              {busy === "generate" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden />
              )}
              {link ? t.regenerate : t.generate}
            </Button>
            {link ? (
              <Button
                type="button"
                size="sm"
                variant="danger"
                disabled={busy !== null}
                onClick={() => void revoke()}
              >
                {busy === "revoke" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                ) : (
                  <ShieldOff className="h-3.5 w-3.5" aria-hidden />
                )}
                {t.revoke}
              </Button>
            ) : null}
          </div>

          {inactive ? (
            <p className="text-[11px] text-admin-muted-2">{t.inactiveHint}</p>
          ) : (
            <p className="text-[11px] leading-5 text-admin-muted-2">{t.securityHint}</p>
          )}
        </div>
      )}

      {message ? (
        <p
          role="status"
          className={`mt-3 rounded-lg px-3 py-2 text-[11px] ${
            message.tone === "ok"
              ? "bg-admin-success/10 text-admin-success-ink"
              : "bg-admin-danger/10 text-admin-danger-ink"
          }`}
        >
          {message.text}
        </p>
      ) : null}
    </Card>
  );
}
