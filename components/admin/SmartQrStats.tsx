"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { getDict, type Locale } from "@/i18n";
import { QR_BUTTON_LABELS, type SmartQrStats } from "@/lib/smart-qr-types";

function Kpi({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-admin-line bg-admin-bg px-3 py-2">
      <p className="text-[11px] font-medium text-admin-muted">{label}</p>
      <p className="text-lg font-bold text-admin-ink">{value.toLocaleString("fr-FR")}</p>
    </div>
  );
}

export default function SmartQrStats({ lang, stats }: { lang: Locale; stats: SmartQrStats }) {
  const t = getDict(lang).smartQr;
  const labels = QR_BUTTON_LABELS[lang];
  const isEmpty = stats.visits.total === 0 && stats.clicks.total === 0;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-admin-ink">
          {t.stats.visits} <span className="font-normal text-admin-muted">/ {t.stats.clicks}</span>
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Kpi label={`${t.stats.visits} · ${t.stats.today}`} value={stats.visits.today} />
          <Kpi label={`${t.stats.visits} · ${t.stats.week}`} value={stats.visits.week} />
          <Kpi label={`${t.stats.visits} · ${t.stats.month}`} value={stats.visits.month} />
          <Kpi label={`${t.stats.visits} · ${t.stats.total}`} value={stats.visits.total} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Kpi label={`${t.stats.clicks} · ${t.stats.today}`} value={stats.clicks.today} />
          <Kpi label={`${t.stats.clicks} · ${t.stats.week}`} value={stats.clicks.week} />
          <Kpi label={`${t.stats.clicks} · ${t.stats.month}`} value={stats.clicks.month} />
          <Kpi label={`${t.stats.clicks} · ${t.stats.total}`} value={stats.clicks.total} />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-admin-ink">{t.stats.last30}</h3>
        {isEmpty ? (
          <p className="rounded-lg border border-dashed border-admin-line p-4 text-center text-xs text-admin-muted">
            {t.stats.empty}
          </p>
        ) : (
          <div className="h-52 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--admin-line, #2a2d31)" />
                <XAxis dataKey="day" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "var(--admin-surface, #17191c)", border: "1px solid var(--admin-line, #2a2d31)", borderRadius: 10, fontSize: 12 }}
                  labelFormatter={(d) => String(d)}
                />
                <Area type="monotone" dataKey="visits" stroke="#e8b54f" strokeWidth={2} fill="rgba(232,181,79,0.14)" name={t.stats.visitsSeries} />
                <Area type="monotone" dataKey="clicks" stroke="#7aa2f7" strokeWidth={2} fill="rgba(122,162,247,0.12)" name={t.stats.clicksSeries} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-admin-ink">{t.stats.byButton}</h3>
        <div className="overflow-x-auto rounded-lg border border-admin-line">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-admin-line text-[11px] uppercase tracking-wide text-admin-muted">
                <th className="px-3 py-2 font-medium">{t.sections.buttons}</th>
                <th className="px-3 py-2 text-right font-medium">{t.stats.total}</th>
                <th className="px-3 py-2 text-right font-medium">{t.stats.perMonth}</th>
              </tr>
            </thead>
            <tbody>
              {stats.byButton.map((row) => (
                <tr key={row.key} className="border-b border-admin-line/50 last:border-0">
                  <td className="px-3 py-1.5 text-admin-ink">{labels[row.key] ?? row.key}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums text-admin-ink">{row.total}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums text-admin-muted">{row.month}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
