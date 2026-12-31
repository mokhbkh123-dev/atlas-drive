"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDict, type Locale } from "@/i18n";

type Settings = {
  whatsappRecipient: string;
  enableDeparture: boolean;
  enableReturn: boolean;
  enableAdmin: boolean;
  reminderDelay: number;
};

const DEFAULTS: Settings = {
  whatsappRecipient: "",
  enableDeparture: true,
  enableReturn: true,
  enableAdmin: true,
  reminderDelay: 24,
};

export default function NotificationSettingsForm({ lang }: { lang: Locale }) {
  const dict = getDict(lang);
  const t = dict.admin.notifications;
  const router = useRouter();

  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [baseline, setBaseline] = useState<Settings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/admin/notifications/settings");
        if (res.ok) {
          const json = await res.json();
          const loaded = {
            whatsappRecipient: json.whatsappRecipient ?? "",
            enableDeparture: json.enableDeparture ?? true,
            enableReturn: json.enableReturn ?? true,
            enableAdmin: json.enableAdmin ?? true,
            reminderDelay: json.reminderDelay ?? 24,
          };
          setSettings(loaded);
          setBaseline(loaded);
        } else {
          setError(dict.apiErrors.GENERIC_ERROR);
        }
      } catch {
        setError(dict.apiErrors.GENERIC_ERROR);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [dict]);

  const dirty =
    settings.whatsappRecipient !== baseline.whatsappRecipient ||
    settings.enableDeparture !== baseline.enableDeparture ||
    settings.enableReturn !== baseline.enableReturn ||
    settings.enableAdmin !== baseline.enableAdmin ||
    settings.reminderDelay !== baseline.reminderDelay;

  const submit = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/admin/notifications/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setBaseline(settings);
        setSaved(true);
        router.refresh();
      } else {
        setError(dict.apiErrors.GENERIC_ERROR);
      }
    } catch {
      setError(dict.apiErrors.GENERIC_ERROR);
    } finally {
      setSaving(false);
    }
  };

  const sendTest = async () => {
    if (testing) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: settings.whatsappRecipient,
          message: t.testMessage,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok) {
        // The new endpoint returns { success: true, wamid } on success.
        if (json?.wamid) {
          setTestResult(t.testSent);
        } else {
          setTestResult(t.testFailed);
        }
      } else {
        setTestResult(t.testFailed);
      }
    } catch {
      setTestResult(t.testFailed);
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-admin-muted">{dict.apiErrors.GENERIC_ERROR}</p>;
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <section className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="text-sm font-semibold text-admin-ink">{t.recipientTitle}</h2>
        <fieldset disabled={saving} className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="whatsappRecipient" className="text-xs font-medium text-admin-muted">
              {t.fields.whatsappRecipient}
            </label>
            <input
              id="whatsappRecipient"
              name="whatsappRecipient"
              type="tel"
              dir="ltr"
              maxLength={32}
              value={settings.whatsappRecipient}
              onChange={(e) => {
                setSettings((c) => ({ ...c, whatsappRecipient: e.target.value }));
                setSaved(false);
                setError("");
              }}
              className="mt-1.5 w-full rounded border border-admin-border-strong bg-admin-bg px-3 py-2 text-sm text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark disabled:opacity-60"
            />
            <p className="mt-1 text-[11px] leading-5 text-admin-muted-2">{t.hints.whatsappRecipient}</p>
          </div>
        </fieldset>
      </section>

      <section className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="text-sm font-semibold text-admin-ink">{t.alertsTitle}</h2>
        <fieldset disabled={saving} className="mt-4 space-y-3">
          {(["enableDeparture", "enableReturn", "enableAdmin"] as const).map((key) => (
            <div key={key} className="flex items-center justify-between rounded-lg border border-admin-line bg-admin-bg px-3 py-2">
              <span className="text-[13px] font-medium text-admin-ink">{t.fields[key]}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings[key]}
                onClick={() => {
                  setSettings((c) => ({ ...c, [key]: !c[key] }));
                  setSaved(false);
                  setError("");
                }}
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                  settings[key] ? "bg-admin-gold" : "bg-admin-line"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    settings[key] ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
          <p className="pt-1 text-[11px] leading-5 text-admin-muted-2">{t.alertsHint}</p>
        </fieldset>
      </section>

      <section className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="text-sm font-semibold text-admin-ink">{t.reminderTitle}</h2>
        <fieldset disabled={saving} className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="reminderDelay" className="text-xs font-medium text-admin-muted">
              {t.fields.reminderDelay}
            </label>
            <input
              id="reminderDelay"
              name="reminderDelay"
              type="number"
              min={1}
              max={720}
              value={settings.reminderDelay}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n)) {
                  setSettings((c) => ({ ...c, reminderDelay: n }));
                  setSaved(false);
                  setError("");
                }
              }}
              className="mt-1.5 w-full rounded border border-admin-border-strong bg-admin-bg px-3 py-2 text-sm text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark disabled:opacity-60"
            />
            <p className="mt-1 text-[11px] leading-5 text-admin-muted-2">{t.hints.reminderDelay}</p>
          </div>
        </fieldset>
      </section>

      {error && (
        <p role="alert" className="rounded-md bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger-ink">{error}</p>
      )}
      {saved && !error && (
        <p role="status" className="rounded-md bg-admin-success/10 px-3 py-2 text-xs text-admin-success-ink">{t.saved}</p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving || !dirty}
          className="rounded bg-admin-gold px-4 py-2 text-xs font-semibold text-admin-on-gold transition-colors hover:bg-admin-gold-light disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? t.saving : t.save}
        </button>
        {!dirty && !saved && (
          <span className="text-[11px] text-admin-muted-2">{t.noChanges}</span>
        )}
        <button
          type="button"
          disabled={testing || !settings.whatsappRecipient}
          onClick={sendTest}
          className="rounded border border-admin-border-strong bg-admin-surface px-4 py-2 text-xs font-semibold text-admin-ink transition-colors hover:bg-admin-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
        >
          {testing ? t.testing : t.test}
        </button>
        {testResult && (
          <span className="text-[11px] text-admin-muted-2">{testResult}</span>
        )}
      </div>
    </form>
  );
}