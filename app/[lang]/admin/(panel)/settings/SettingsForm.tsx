"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDict, tApiError, type Locale } from "@/i18n";

type Field = {
  key: string;
  label: string;
  hint: string;
  value: string;
  stored: boolean;
  type: "text" | "tel" | "email" | "url" | "textarea";
  section: "contact" | "social" | "billing" | "contract";
};

export default function SettingsForm({ lang, fields }: { lang: Locale; fields: Field[] }) {
  const dict = getDict(lang);
  const t = dict.admin.settings;
  const router = useRouter();

  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((field) => [field.key, field.value]))
  );
  const [baseline, setBaseline] = useState(values);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const dirty = fields.some((field) => values[field.key] !== baseline[field.key]);
  const sections = [
    { key: "contact", title: t.contactTitle, hint: t.clearedHint },
    { key: "social", title: t.socialTitle, hint: t.socialHint },
    { key: "billing", title: t.billingTitle, hint: "" },
    { key: "contract", title: t.contractTitle, hint: t.contractHint },
  ] as const;

  const submit = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const changes = Object.fromEntries(
        Object.entries(values).filter(([key, value]) => value !== baseline[key])
      );
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: changes }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        const normalized = Object.fromEntries(
          Object.entries(values).map(([key, value]) => [key, data.settings[key] ?? value])
        );
        setValues(normalized);
        setBaseline(normalized);
        setSaved(true);
        router.refresh();
      } else {
        setError(tApiError(dict, data?.code, data));
      }
    } catch (err) {
      console.error(err);
      setError(dict.apiErrors.GENERIC_ERROR);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {sections.map((section) => (
        <section key={section.key} aria-labelledby={`${section.key}-title`} className="rounded-xl border border-admin-line bg-admin-surface p-5">
          <h2 id={`${section.key}-title`} className="text-sm font-semibold text-admin-ink">{section.title}</h2>
          {section.hint && <p className="mt-1 text-xs leading-5 text-admin-muted-2">{section.hint}</p>}
          <fieldset disabled={saving} className="mt-4 grid min-w-0 gap-4 sm:grid-cols-2">
            {fields.filter((field) => field.section === section.key).map((field) => (
              <div key={field.key} className={field.type === "textarea" ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={field.key} className="text-xs font-medium text-admin-muted">
                    {field.label}
                  </label>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      field.stored ? "bg-admin-success/10 text-admin-success-ink" : "bg-admin-bg text-admin-muted-2"
                    }`}
                  >
                    {field.stored ? t.sourceStored : field.section === "social" ? t.sourceHidden : t.sourceDefault}
                  </span>
                </div>
                {field.type === "textarea" ? (
                  <textarea
                    id={field.key}
                    name={field.key}
                    dir="auto"
                    rows={10}
                    maxLength={20000}
                    aria-describedby={`${field.key}-hint`}
                    value={values[field.key]}
                    onChange={(event) => {
                      setValues((current) => ({ ...current, [field.key]: event.target.value }));
                      setSaved(false);
                      setError("");
                    }}
                    className="mt-1.5 w-full resize-y rounded border border-admin-border-strong bg-admin-bg px-3 py-2 text-sm text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark disabled:opacity-60"
                  />
                ) : (
                  <input
                    id={field.key}
                    name={field.key}
                    type={field.type}
                    dir={field.type === "text" ? "auto" : "ltr"}
                    maxLength={field.type === "url" ? 2048 : field.type === "tel" ? 32 : field.key === "invoice_tax_rate" ? 8 : field.key === "contract_link_ttl_hours" ? 3 : 160}
                    inputMode={field.key === "contract_link_ttl_hours" ? "numeric" : undefined}
                    aria-describedby={`${field.key}-hint`}
                    value={values[field.key]}
                    onChange={(event) => {
                      setValues((current) => ({ ...current, [field.key]: event.target.value }));
                      setSaved(false);
                      setError("");
                    }}
                    className="mt-1.5 w-full rounded border border-admin-border-strong bg-admin-bg px-3 py-2 text-sm text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark disabled:opacity-60"
                  />
                )}
                <p id={`${field.key}-hint`} className="mt-1 text-[11px] leading-5 text-admin-muted-2">{field.hint}</p>
              </div>
            ))}
          </fieldset>
        </section>
      ))}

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
      </div>
    </form>
  );
}
