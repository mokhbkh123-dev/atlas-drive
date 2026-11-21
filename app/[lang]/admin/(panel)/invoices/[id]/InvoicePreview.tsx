"use client";

import { Download, ExternalLink, Printer } from "lucide-react";

import { buttonClass } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";

export default function InvoicePreview({
  lang,
  invoiceId,
  number,
  version,
}: {
  lang: Locale;
  invoiceId: string;
  number: string;
  version: number;
}) {
  const d = getDict(lang).invoices.document;
  const src = `/api/admin/invoices/${invoiceId}/pdf?inline=1&v=${version}`;
  const embed = `${src}#toolbar=0&navpanes=0&statusbar=0&view=Fit`;
  const download = `/api/admin/invoices/${invoiceId}/pdf`;

  return (
    <div className="overflow-hidden rounded-xl border border-admin-line bg-admin-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-line px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-admin-ink">{d.previewTitle}</p>
          <p className="font-mono text-xs text-admin-muted">{number}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={download} className={buttonClass("primary", "sm")}>
            <Download className="h-4 w-4" aria-hidden />
            {d.download}
          </a>
          <button
            type="button"
            onClick={() => window.open(src, "_blank", "noopener,noreferrer")}
            className={buttonClass("secondary", "sm")}
          >
            <Printer className="h-4 w-4" aria-hidden />
            {d.print}
          </button>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className={buttonClass("secondary", "sm")}
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            {d.openPdf}
          </a>
        </div>
      </div>
      <div className="bg-admin-bg p-4">
        <iframe
          title={d.previewTitle}
          src={embed}
          className="mx-auto block aspect-[148/210] w-full max-w-[560px] rounded-lg border border-admin-line bg-white"
        />
      </div>
    </div>
  );
}
