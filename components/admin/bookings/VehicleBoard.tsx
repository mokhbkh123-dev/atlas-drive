import Link from "next/link";
import { Car, Eye } from "lucide-react";

import { getDict, tEnum, type Locale } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/admin/ui";
import { AdminPrice } from "@/components/admin/Currency";
import type { ReservationRow } from "./types";

const STATUS_TONE: Record<string, "success" | "warning" | "danger" | "neutral" | "info"> = {
  PENDING: "warning",
  CONFIRMED: "success",
  READY_FOR_PICKUP: "success",
  IN_PROGRESS: "info",
  COMPLETED: "neutral",
  REJECTED: "danger",
  CANCELLED: "danger",
};

export default function VehicleBoard({
  lang,
  rows,
}: {
  lang: Locale;
  rows: ReservationRow[];
}) {
  const dict = getDict(lang);
  const t = dict.reservations.management;

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-admin-line bg-admin-surface px-6 py-14 text-center">
        <Car className="mx-auto h-8 w-8 text-admin-gold-ink" aria-hidden />
        <p className="mt-2 text-sm font-semibold text-admin-ink">{t.vehicleView.empty}</p>
      </div>
    );
  }

  const groups = new Map<string, { row: ReservationRow; bookings: ReservationRow[] }>();
  for (const row of rows) {
    const group = groups.get(row.carId);
    if (group) group.bookings.push(row);
    else groups.set(row.carId, { row, bookings: [row] });
  }
  const ordered = [...groups.values()].sort((a, b) =>
    a.row.carLabel.localeCompare(b.row.carLabel, lang)
  );

  return (
    <div className="grid grid-cols-1 gap-[var(--bk-gap)] dash:grid-cols-2">
      {ordered.map(({ row, bookings }) => (
        <article
          key={row.carId}
          className="overflow-hidden rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)]"
        >
          <header className="flex items-center gap-3 border-b border-admin-line px-4 py-3">
            {row.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.image}
                alt=""
                loading="lazy"
                className="h-11 w-[68px] shrink-0 rounded-lg border border-admin-line object-cover"
              />
            ) : (
              <span className="flex h-11 w-[68px] shrink-0 items-center justify-center rounded-lg border border-admin-line bg-admin-bg text-admin-muted-2">
                <Car className="h-5 w-5" aria-hidden />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-admin-ink">{row.carLabel}</p>
              <p className="truncate text-[11px] text-admin-muted-2" dir="ltr">
                {row.plate || t.table.noPlate}
              </p>
            </div>
            <Badge tone="navy" className="shrink-0">
              {t.vehicleView[bookings.length > 1 ? "count" : "countOne"].replace(
                "{count}",
                String(bookings.length)
              )}
            </Badge>
          </header>

          <ul className="divide-y divide-admin-line/70">
            {bookings.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2">
                <span className="font-bold text-[11.5px] text-admin-ink" dir="ltr">
                  {booking.ref}
                </span>
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-admin-muted">
                  {booking.customerName}
                </span>
                <span className="whitespace-nowrap text-[11px] text-admin-muted-2" dir="ltr">
                  {formatDate(booking.pickupIso, lang)} → {formatDate(booking.returnIso, lang)}
                </span>
                <Badge tone={STATUS_TONE[booking.status] ?? "neutral"}>
                  {tEnum(dict, "bookingStatus", booking.status)}
                </Badge>
                <span className="whitespace-nowrap text-[11.5px] font-semibold text-admin-ink">
                  <AdminPrice amount={booking.total} lang={lang} />
                </span>
                <Link
                  href={`/${lang}/admin/bookings/${booking.id}`}
                  aria-label={`${t.table.view} — ${booking.ref}`}
                  title={t.table.view}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
