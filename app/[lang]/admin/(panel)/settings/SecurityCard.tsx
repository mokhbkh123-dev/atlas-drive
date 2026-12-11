"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDict, tApiError, type Locale } from "@/i18n";

export default function SecurityCard({ lang }: { lang: Locale }) {
  const dict = getDict(lang);
  const t = dict.admin.settings;
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState("");

  const dirty = currentPassword || newPassword || confirmPassword;

  const inputClass =
    "mt-1.5 w-full rounded border border-admin-border-strong bg-admin-bg px-3 py-2 text-sm text-admin-ink outline-none focus:border-admin-gold-dark focus:ring-2 focus:ring-admin-gold-dark disabled:opacity-60";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setChanged(false);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setChanged(true);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        router.push(`/${lang}/admin/login`);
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
    <section aria-labelledby="security-title" className="rounded-xl border border-admin-line bg-admin-surface p-5">
      <h2 id="security-title" className="text-sm font-semibold text-admin-ink">{t.securityTitle}</h2>
      <p className="mt-1 text-xs leading-5 text-admin-muted-2">{t.securityHint}</p>

      <form className="mt-4 grid min-w-0 gap-4 sm:grid-cols-3" onSubmit={submit}>
        <div className="min-w-0">
          <label htmlFor="currentPassword" className="text-xs font-medium text-admin-muted">
            {t.currentPassword}
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            aria-describedby="currentPassword-hint"
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
              setError("");
            }}
            className={inputClass}
          />
          <p id="currentPassword-hint" className="mt-1 text-[11px] leading-5 text-admin-muted-2">{t.currentPasswordHint}</p>
        </div>
        <div className="min-w-0">
          <label htmlFor="newPassword" className="text-xs font-medium text-admin-muted">
            {t.newPassword}
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            aria-describedby="newPassword-hint"
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value);
              setError("");
            }}
            className={inputClass}
          />
          <p id="newPassword-hint" className="mt-1 text-[11px] leading-5 text-admin-muted-2">{t.newPasswordHint}</p>
        </div>
        <div className="min-w-0">
          <label htmlFor="confirmPassword" className="text-xs font-medium text-admin-muted">
            {t.confirmPassword}
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-describedby="confirmPassword-hint"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setError("");
            }}
            className={inputClass}
          />
          <p id="confirmPassword-hint" className="mt-1 text-[11px] leading-5 text-admin-muted-2">{t.confirmPasswordHint}</p>
        </div>

        <fieldset disabled={saving} className="sm:col-span-3">
          {error && (
            <p role="alert" className="mb-3 rounded-md bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger-ink">{error}</p>
          )}
          {changed && !error && (
            <p role="status" className="mb-3 rounded-md bg-admin-success/10 px-3 py-2 text-xs text-admin-success-ink">{t.changed}</p>
          )}
          <button
            type="submit"
            disabled={!dirty}
            className="rounded bg-admin-gold px-4 py-2 text-xs font-semibold text-admin-on-gold transition-colors hover:bg-admin-gold-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? t.changing : t.changePassword}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
