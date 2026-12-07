"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button, Input, Label } from "@/components/admin/ui";
import { AdminPrice } from "@/components/admin/Currency";
import { roundMoney } from "@/lib/booking-pricing";
import { getDict, tApiError, type Locale } from "@/i18n";

export default function InvoiceTaxEditor({
  lang,
  invoiceId,
  taxRate,
  subtotal,
  discount,
}: {
  lang: Locale;
  invoiceId: string;
  taxRate: number;
  subtotal: number;
  discount: number;
}) {
  const dict = getDict(lang);
  const t = dict.invoices.tax;
  const router = useRouter();

  const [value, setValue] = useState(String(taxRate));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const parsed = Number(value.replace(",", "."));
  const valid = value.trim() !== "" && Number.isFinite(parsed) && parsed >= 0 && parsed <= 100;
  const net = roundMoney(subtotal - discount);
  const taxAmount = valid ? roundMoney((net * parsed) / 100) : 0;
  const total = roundMoney(net + taxAmount);

  async function save() {
    if (!valid) return;
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taxRate: parsed }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setSaved(true);
        router.refresh();
      } else {
        setError(tApiError(dict, data?.code, data));
      }
    } catch (err) {
      console.error(err);
      setError(dict.apiErrors.GENERIC_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border border-admin-line bg-admin-surface p-4">
      <h2 className="text-sm font-medium text-admin-ink">{t.title}</h2>
      <p className="mt-1 text-xs text-admin-muted">{t.hint}</p>

      <div className="mt-3 flex items-end gap-2">
        <div className="w-28">
          <Label htmlFor="invoice-tax-rate">{t.label}</Label>
          <Input
            id="invoice-tax-rate"
            type="number"
            min={0}
            max={100}
            step="0.01"
            inputMode="decimal"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setSaved(false);
            }}
          />
        </div>
        <Button variant="primary" size="sm" disabled={busy || !valid} onClick={save}>
          {t.save}
        </Button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-admin-danger/30 bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger-ink"
        >
          {error}
        </p>
      ) : null}
      {saved && !error ? (
        <p
          role="status"
          className="mt-3 rounded-lg border border-admin-success/30 bg-admin-success/10 px-3 py-2 text-xs text-admin-success-ink"
        >
          {t.saved}
        </p>
      ) : null}

      <dl className="mt-3 space-y-1 border-t border-admin-line pt-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-admin-muted">{t.net}</dt>
          <dd className="text-admin-ink"><AdminPrice amount={net} lang={lang} /></dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-admin-muted">
            {t.tax} {valid ? `(${parsed} %)` : ""}
          </dt>
          <dd className="text-admin-ink"><AdminPrice amount={taxAmount} lang={lang} /></dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-admin-line pt-1.5 font-medium">
          <dt className="text-admin-ink">{t.total}</dt>
          <dd className="text-admin-ink"><AdminPrice amount={total} lang={lang} /></dd>
        </div>
      </dl>
    </div>
  );
}
