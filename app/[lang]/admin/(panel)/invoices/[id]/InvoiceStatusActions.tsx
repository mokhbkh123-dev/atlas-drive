"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";

import { Button, ConfirmDialog, buttonClass } from "@/components/admin/ui";
import { getDict, tApiError, type Locale } from "@/i18n";

export default function InvoiceStatusActions({
  lang,
  invoiceId,
  status,
}: {
  lang: Locale;
  invoiceId: string;
  status: string;
}) {
  const dict = getDict(lang);
  const t = dict.invoices.actions;
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmVoid, setConfirmVoid] = useState(false);

  async function patch(next: string) {
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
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
    <div className="space-y-3">
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger"
        >
          {error}
        </p>
      ) : null}
      {saved && !error ? (
        <p
          role="status"
          className="rounded-lg border border-admin-success/30 bg-admin-success/10 px-4 py-3 text-sm text-admin-success"
        >
          {t.saved}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => window.print()}
          className={buttonClass("secondary", "sm")}
        >
          <Printer className="h-4 w-4" aria-hidden />
          {dict.invoices.document.print}
        </button>

        {status === "PAID" ? (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => patch("ISSUED")}>
            {t.reopen}
          </Button>
        ) : status === "VOID" ? (
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => patch("ISSUED")}>
            {t.reopen}
          </Button>
        ) : (
          <Button variant="primary" size="sm" disabled={busy} onClick={() => patch("PAID")}>
            {t.markPaid}
          </Button>
        )}

        {status !== "VOID" ? (
          <Button
            variant="danger"
            size="sm"
            disabled={busy}
            onClick={() => setConfirmVoid(true)}
          >
            {t.void}
          </Button>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmVoid}
        onClose={() => setConfirmVoid(false)}
        title={t.void}
        description={t.voidConfirm}
        confirmLabel={t.void}
        cancelLabel={t.cancel}
        loading={busy}
        onConfirm={() => {
          setConfirmVoid(false);
          void patch("VOID");
        }}
      />
    </div>
  );
}
