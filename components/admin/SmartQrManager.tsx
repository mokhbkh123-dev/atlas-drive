"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Eye,
  QrCode,
  Save,
  Upload,
} from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import {
  SMART_QR_BUTTONS,
  SMART_QR_LOCALES,
  buildVCard,
  type SmartQrButtonKey,
  type SmartQrButtonState,
  type SmartQrConfig,
  type SmartQrStats as SmartQrStatsData,
} from "@/lib/smart-qr-types";
import { Button, Card, CardContent, CardHeader, CardTitle, Field, Input, Textarea, useToast } from "./ui";
import { cn } from "./ui/utils";
import QrPageClient from "@/app/qr/QrPageClient";
import SmartQrStats from "./SmartQrStats";

export default function SmartQrManager({
  lang,
  initialConfig,
  initialStats,
  qrSvg,
  publicUrl,
}: {
  lang: Locale;
  initialConfig: SmartQrConfig;
  initialStats: SmartQrStatsData;
  qrSvg: string;
  publicUrl: string;
}) {
  const t = getDict(lang).smartQr;
  const router = useRouter();
  const toast = useToast();
  const [draft, setDraft] = useState<SmartQrConfig>(initialConfig);
  const [published, setPublished] = useState(initialConfig);
  const [saving, setSaving] = useState(false);
  const [welcomeTab, setWelcomeTab] = useState<(typeof SMART_QR_LOCALES)[number]>("fr");
  const fileRef = useRef<HTMLInputElement>(null);

  const dirty = JSON.stringify(draft) !== JSON.stringify(published);

  function set<K extends keyof SmartQrConfig>(key: K, value: SmartQrConfig[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function setColor(key: keyof SmartQrConfig["colors"], value: string) {
    setDraft((d) => ({ ...d, colors: { ...d.colors, [key]: value } }));
  }

  function moveButton(index: number, dir: -1 | 1) {
    setDraft((d) => {
      const buttons = [...d.buttons];
      const j = index + dir;
      if (j < 0 || j >= buttons.length) return d;
      [buttons[index], buttons[j]] = [buttons[j], buttons[index]];
      return { ...d, buttons };
    });
  }

  function toggleButton(key: SmartQrButtonKey) {
    setDraft((d) => ({
      ...d,
      buttons: d.buttons.map((b) => (b.key === key ? { ...b, enabled: !b.enabled } : b)),
    }));
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/smart-qr", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: draft }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        config?: SmartQrConfig;
        error?: string;
      };
      if (res.ok && json.config) {
        setDraft(json.config);
        setPublished(json.config);
        toast.success(t.saved);
        router.refresh();
      } else {
        toast.error(json.error || t.saveError);
      }
    } catch {
      toast.error(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  async function uploadLogo(file: File) {
    const form = new FormData();
    form.append("kind", "site");
    form.append("file", file);
    const res = await fetch("/api/admin/uploads", { method: "POST", body: form });
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (res.ok && json.url) {
      set("logoUrl", json.url);
      toast.success(t.saved);
    } else {
      toast.error(json.error || t.saveError);
    }
  }

  const colorField = (key: keyof SmartQrConfig["colors"], label: string) => (
    <div key={key} className="flex items-center justify-between gap-3 rounded-lg border border-admin-line bg-admin-bg px-3 py-2">
      <span className="text-[13px] font-medium text-admin-ink">{label}</span>
      <div className="flex items-center gap-2">
        <code className="text-[11px] text-admin-muted" dir="ltr">
          {draft.colors[key]}
        </code>
        <input
          type="color"
          value={draft.colors[key]}
          onChange={(e) => setColor(key, e.target.value)}
          className="h-7 w-9 cursor-pointer rounded border border-admin-line bg-transparent"
          aria-label={label}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-admin-ink">{t.title}</h1>
          <p className="text-[13px] text-admin-muted">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener"
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg border border-admin-border-strong bg-admin-surface px-3 text-[13px] font-medium text-admin-ink transition-colors hover:bg-admin-surface-elevated"
            )}
          >
            <ExternalLink className="h-4 w-4 text-admin-muted" aria-hidden />
            {t.openPage}
          </a>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-[13px] font-semibold transition-all",
              dirty && !saving
                ? "bg-[linear-gradient(90deg,#f7d97d,#d4a11f)] text-[#17191c] shadow-[0_6px_18px_-8px_rgba(212,161,31,0.8)] hover:brightness-105"
                : "cursor-not-allowed bg-admin-surface text-admin-muted border border-admin-line"
            )}
          >
            <Save className="h-4 w-4" aria-hidden />
            {saving ? t.saving : t.save}
          </button>
        </div>
      </div>

      {dirty ? <p className="text-[12px] font-medium text-admin-gold">{t.unsaved}</p> : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        {/* -------------------------------- form -------------------------------- */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t.sections.contact}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label={t.fields.brandName} htmlFor="sq-brand">
                <Input id="sq-brand" value={draft.brandName} onChange={(e) => set("brandName", e.target.value)} />
              </Field>
              <Field label={t.fields.logoUrl} htmlFor="sq-logo" hint={t.hints.logo}>
                <div className="flex gap-2">
                  <Input
                    id="sq-logo"
                    dir="ltr"
                    value={draft.logoUrl}
                    onChange={(e) => set("logoUrl", e.target.value)}
                    className="min-w-0 flex-1"
                  />
                  <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                    <Upload className="h-3.5 w-3.5" aria-hidden />
                    {t.fields.logoUpload}
                  </Button>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadLogo(file);
                    e.target.value = "";
                  }}
                />
                {draft.logoUrl ? (
                  <div className="mt-2 rounded-lg bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={draft.logoUrl} alt="" className="h-8 w-auto" />
                  </div>
                ) : null}
              </Field>
              <Field label={t.fields.phone} htmlFor="sq-phone">
                <Input id="sq-phone" dir="ltr" value={draft.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+212 6 00 00 00 00" />
              </Field>
              <Field label={t.fields.whatsapp} htmlFor="sq-wa">
                <Input id="sq-wa" dir="ltr" value={draft.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="212600000000" />
              </Field>
              <Field label={t.fields.instagram} htmlFor="sq-ig">
                <Input id="sq-ig" dir="ltr" value={draft.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="https://instagram.com/…" />
              </Field>
              <Field label={t.fields.facebook} htmlFor="sq-fb">
                <Input id="sq-fb" dir="ltr" value={draft.facebook} onChange={(e) => set("facebook", e.target.value)} placeholder="https://facebook.com/…" />
              </Field>
              <Field label={t.fields.website} htmlFor="sq-web">
                <Input id="sq-web" dir="ltr" value={draft.website} onChange={(e) => set("website", e.target.value)} placeholder="https://numbercars.com" />
              </Field>
              <Field label={t.fields.bookingUrl} htmlFor="sq-booking" hint={t.hints.booking}>
                <Input id="sq-booking" dir="ltr" value={draft.bookingUrl} onChange={(e) => set("bookingUrl", e.target.value)} />
              </Field>
              <Field label={t.fields.mapsUrl} htmlFor="sq-maps" hint={t.hints.maps}>
                <Input id="sq-maps" dir="ltr" value={draft.mapsUrl} onChange={(e) => set("mapsUrl", e.target.value)} placeholder="https://maps.google.com/?q=…" />
              </Field>
              <Field label={t.fields.address} htmlFor="sq-addr">
                <Input id="sq-addr" value={draft.address} onChange={(e) => set("address", e.target.value)} placeholder="Agadir, Maroc" />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.sections.colors}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {colorField("background", t.colors.background)}
              {colorField("surface", t.colors.surface)}
              {colorField("text", t.colors.text)}
              {colorField("accent", t.colors.accent)}
              {colorField("accentText", t.colors.accentText)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.sections.buttons}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {draft.buttons.map((button: SmartQrButtonState, i: number) => (
                <div
                  key={button.key}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border border-admin-line bg-admin-bg px-3 py-2",
                    !button.enabled && "opacity-50"
                  )}
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => moveButton(i, -1)}
                      disabled={i === 0}
                      className="text-admin-muted transition-colors hover:text-admin-ink disabled:opacity-30"
                      aria-label={t.buttons.up}
                      title={t.buttons.up}
                    >
                      <ChevronUp className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveButton(i, 1)}
                      disabled={i === draft.buttons.length - 1}
                      className="text-admin-muted transition-colors hover:text-admin-ink disabled:opacity-30"
                      aria-label={t.buttons.down}
                      title={t.buttons.down}
                    >
                      <ChevronDown className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  <span className="flex-1 text-[13px] font-medium text-admin-ink">
                    {t.buttons[button.key]}
                    <span className="ml-2 text-[11px] font-normal text-admin-muted">
                      ({button.enabled ? t.buttons.enabled : t.buttons.disabled})
                    </span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={button.enabled}
                    onClick={() => toggleButton(button.key)}
                    className={cn(
                      "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                      button.enabled ? "bg-admin-gold" : "bg-admin-line"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all",
                        button.enabled ? "left-[18px]" : "left-0.5"
                      )}
                    />
                  </button>
                </div>
              ))}
              <p className="pt-1 text-[11.5px] text-admin-muted">
                {SMART_QR_BUTTONS.length - draft.buttons.filter((b) => b.enabled).length}{" "}
                {t.buttons.disabled.toLowerCase()}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.sections.welcome}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex gap-1.5">
                {SMART_QR_LOCALES.map((locale) => (
                  <button
                    key={locale}
                    type="button"
                    onClick={() => setWelcomeTab(locale)}
                    className={cn(
                      "rounded-full px-3 py-1 text-[12px] font-medium transition-colors",
                      welcomeTab === locale
                        ? "bg-admin-gold text-[#17191c]"
                        : "border border-admin-line text-admin-muted hover:text-admin-ink"
                    )}
                  >
                    {t.welcomeTabs[locale]}
                  </button>
                ))}
              </div>
              <Textarea
                rows={5}
                dir={welcomeTab === "ar" ? "rtl" : "ltr"}
                value={draft.welcome[welcomeTab]}
                onChange={(e) => set("welcome", { ...draft.welcome, [welcomeTab]: e.target.value })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.sections.vcard}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-2 text-[12px] text-admin-muted">{t.vcardNote}</p>
              <Textarea
                readOnly
                rows={8}
                dir="ltr"
                className="font-mono text-[11.5px]"
                value={buildVCard(draft)}
              />
            </CardContent>
          </Card>
        </div>

        {/* ------------------------------- preview + qr ------------------------------- */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>
                <span className="inline-flex items-center gap-2">
                  <Eye className="h-4 w-4 text-admin-gold" aria-hidden />
                  {t.sections.preview}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mx-auto max-w-[340px] overflow-hidden rounded-[26px] border-4 border-admin-navy-2 bg-black shadow-2xl">
                <div className="max-h-[560px] overflow-y-auto">
                  <QrPageClient config={draft} embedded />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <span className="inline-flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-admin-gold" aria-hidden />
                  {t.sections.qr}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-[12px] text-admin-muted">{t.qr.note}</p>
              <div className="flex items-center gap-4">
                <div
                  className="shrink-0 rounded-lg bg-white p-2 [&>svg]:h-36 [&>svg]:w-36"
                  // The SVG is generated locally from the permanent /qr URL.
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
                <div className="min-w-0 space-y-1 text-[12px]">
                  <p className="font-medium text-admin-ink">{t.qr.url}</p>
                  <code className="block break-all text-admin-muted" dir="ltr">
                    {publicUrl}
                  </code>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <a
                  href="/api/admin/smart-qr/qr?format=png"
                  download
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-admin-line bg-admin-bg px-2 py-2 text-[12px] font-medium text-admin-ink transition-colors hover:border-admin-gold"
                >
                  <Download className="h-3.5 w-3.5 text-admin-gold" aria-hidden />
                  {t.qr.png}
                </a>
                <a
                  href="/api/admin/smart-qr/qr?format=svg"
                  download
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-admin-line bg-admin-bg px-2 py-2 text-[12px] font-medium text-admin-ink transition-colors hover:border-admin-gold"
                >
                  <Download className="h-3.5 w-3.5 text-admin-gold" aria-hidden />
                  {t.qr.svg}
                </a>
                <a
                  href="/api/admin/smart-qr/qr?format=pdf"
                  download
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-admin-line bg-admin-bg px-2 py-2 text-[12px] font-medium text-admin-ink transition-colors hover:border-admin-gold"
                >
                  <Download className="h-3.5 w-3.5 text-admin-gold" aria-hidden />
                  {t.qr.pdf}
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.sections.stats}</CardTitle>
            </CardHeader>
            <CardContent>
              <SmartQrStats lang={lang} stats={initialStats} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
