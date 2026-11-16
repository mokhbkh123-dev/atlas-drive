"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/admin/ui";
import { getDict, tApiError, type Locale } from "@/i18n";

type Issued = { id: string; number: string };

export default function InvoiceAction({
  lang,
  bookingId,
  invoice,
}: {
  lang: Locale;
  bookingId: string;
  invoice: Issued | null;
}) {
  const dict = getDict(lang);
  const t = dict.invoices.booking;
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState<Issued | null>(invoice);

  async function issue() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}/invoice`, {
        method: "POST",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.invoice) {
        setIssued(data.invoice);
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
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger"
          >
            {error}
          </p>
        ) : null}

        {issued ? (
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/${lang}/admin/invoices/${issued.id}`}
              className="inline-flex items-center gap-2 text-sm text-admin-gold hover:underline"
            >
              <FileText className="h-4 w-4" aria-hidden />
              {t.openInvoice}
            </Link>
            <span className="font-mono text-xs text-admin-muted">{issued.number}</span>
          </div>
        ) : (
          <Button variant="secondary" size="sm" disabled={busy} onClick={issue}>
            <FileText className="h-4 w-4" aria-hidden />
            {busy ? t.issuing : t.issue}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
