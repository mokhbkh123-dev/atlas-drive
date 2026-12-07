import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { formatPercent } from "@/components/admin/dashboard/format";
import type { KpiKey, ReservationStats } from "./types";

const TONES: Record<KpiKey, { icon: string; line: string }> = {
  total: {
    icon: "bg-admin-gold-soft text-admin-gold-ink ring-1 ring-admin-gold/20",
    line: "text-admin-gold-ink",
  },
  confirmed: {
    icon: "bg-admin-success/10 text-admin-success-ink",
    line: "text-admin-success-ink",
  },
  pending: {
    icon: "bg-admin-warning/10 text-admin-warning-ink",
    line: "text-admin-warning-ink",
  },
  cancelled: {
    icon: "bg-admin-danger/10 text-admin-danger-ink",
    line: "text-admin-danger-ink",
  },
};

const ICONS: Record<KpiKey, LucideIcon> = {
  total: CalendarDays,
  confirmed: CheckCircle2,
  pending: Clock3,
  cancelled: XCircle,
};

/** Small real monthly series (counts by creation month), no invented curve. */
function Sparkline({ values, tone }: { values: number[]; tone: string }) {
  if (values.length < 2 || values.every((value) => value === 0)) return null;
  const width = 84;
  const height = 30;
  const pad = 3;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = pad + (index * (width - pad * 2)) / (values.length - 1);
      const y = height - pad - ((value - min) / span) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`h-[26px] w-[74px] shrink-0 ${tone}`}
      aria-hidden
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
    </svg>
  );
}

function TrendBadge({ stats, lang }: { stats: ReservationStats; lang: Locale }) {
  const t = getDict(lang).reservations.management.kpis;
  if (!stats.trend) {
    return <span className="truncate text-[10.5px] text-admin-muted-2">{t.noHistory}</span>;
  }
  const Icon =
    stats.trend.direction === "up"
      ? ArrowUpRight
      : stats.trend.direction === "down"
        ? ArrowDownRight
        : ArrowRight;
  const sign =
    stats.trend.direction === "up" ? "+" : stats.trend.direction === "down" ? "−" : "";
  const percent = formatPercent(Math.abs(stats.trend.percent) / 100, lang);
  const tone =
    stats.trend.direction === "up"
      ? "text-admin-success-ink"
      : stats.trend.direction === "down"
        ? "text-admin-danger-ink"
        : "text-admin-muted";
  return (
    <span className={`inline-flex min-w-0 items-center gap-1 text-[10.5px] font-semibold ${tone}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden />
      <span className="truncate">{t.thisMonth.replace("{percent}", `${sign}${percent}`)}</span>
    </span>
  );
}

export default function ReservationsKpis({
  lang,
  stats,
}: {
  lang: Locale;
  stats: ReservationStats;
}) {
  const t = getDict(lang).reservations.management.kpis;
  const keys: KpiKey[] = ["total", "confirmed", "pending", "cancelled"];

  return (
    <div className="grid grid-cols-1 gap-[var(--bk-gap)] sm:grid-cols-2 dash:grid-cols-4">
      {keys.map((key) => {
        const Icon = ICONS[key];
        const tone = TONES[key];
        const count = stats.counts[key];
        const share = stats.counts.total > 0 ? count / stats.counts.total : 0;
        return (
          <article
            key={key}
            className="flex flex-col justify-between rounded-xl border border-admin-line bg-admin-surface p-3.5 shadow-[var(--admin-shadow-card)] dash:h-[clamp(96px,6.6vw,106px)]"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone.icon}`}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-admin-muted">{t[key]}</p>
                <p className="mt-0.5 truncate text-[clamp(20px,1.45vw,25px)] font-bold leading-7 tracking-tight text-admin-ink">
                  {count}
                </p>
              </div>
            </div>
            <div className="mt-1 flex items-end justify-between gap-2">
              {key === "total" ? (
                <TrendBadge stats={stats} lang={lang} />
              ) : (
                <span className="truncate text-[10.5px] text-admin-muted-2">
                  {t.ofTotal.replace("{percent}", formatPercent(Math.round(share * 100) / 100, lang))}
                </span>
              )}
              <Sparkline values={stats.series[key]} tone={tone.line} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
