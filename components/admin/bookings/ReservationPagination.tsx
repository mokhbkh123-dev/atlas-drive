import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { interpolate, formatNumber } from "@/components/admin/dashboard/format";
import { cn } from "@/components/admin/ui";

/** Page numbers with a single gap marker when the list gets long. */
function pageWindow(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const valid = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  valid.forEach((page, index) => {
    if (index > 0 && page - valid[index - 1]! > 1) result.push("gap");
    result.push(page);
  });
  return result;
}

export default function ReservationPagination({
  lang,
  page,
  pageSize,
  total,
  basePath,
  params,
}: {
  lang: Locale;
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  params: Record<string, string>;
}) {
  const t = getDict(lang).reservations.management.pagination;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const href = (target: number) => {
    const query = new URLSearchParams(params);
    query.set("page", String(target));
    return `${basePath}?${query.toString()}`;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-admin-line px-4 py-2.5">
      <p className="text-[11.5px] text-admin-muted">
        {interpolate(t.showing, {
          from: formatNumber(from, lang),
          to: formatNumber(to, lang),
          total: formatNumber(total, lang),
        })}
      </p>
      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            scroll={false}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-admin-border-strong px-2.5 text-[11.5px] font-medium text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
          >
            <ChevronLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            {t.previous}
          </Link>
        ) : (
          <span className="inline-flex h-8 cursor-not-allowed items-center gap-1 rounded-lg border border-admin-border-strong px-2.5 text-[11.5px] font-medium text-admin-muted-2 opacity-60">
            <ChevronLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            {t.previous}
          </span>
        )}

        {pageWindow(page, pages).map((item, index) =>
          item === "gap" ? (
            <span key={`gap-${index}`} className="px-1 text-[11.5px] text-admin-muted-2">
              …
            </span>
          ) : (
            <Link
              key={item}
              href={href(item)}
              scroll={false}
              aria-current={item === page ? "page" : undefined}
              aria-label={t.page.replace("{number}", String(item))}
              className={cn(
                "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-[11.5px] font-semibold transition-colors",
                item === page
                  ? "border-transparent bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] text-admin-on-gold"
                  : "border-admin-line text-admin-muted hover:border-admin-gold-dark hover:text-admin-gold-ink"
              )}
            >
              {item}
            </Link>
          )
        )}

        {page < pages ? (
          <Link
            href={href(page + 1)}
            scroll={false}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-admin-border-strong px-2.5 text-[11.5px] font-medium text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
          >
            {t.next}
            <ChevronRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          </Link>
        ) : (
          <span className="inline-flex h-8 cursor-not-allowed items-center gap-1 rounded-lg border border-admin-border-strong px-2.5 text-[11.5px] font-medium text-admin-muted-2 opacity-60">
            {t.next}
            <ChevronRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          </span>
        )}
      </div>
    </div>
  );
}
