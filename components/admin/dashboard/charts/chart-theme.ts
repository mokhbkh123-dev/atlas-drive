/** Shared chart palette (spec §3) and Recharts styling tokens. */
export const CHART_COLORS = {
  navy: "var(--admin-ink)",
  red: "var(--admin-danger-ink)",
  blue: "var(--admin-info)",
  teal: "var(--admin-chart-teal)",
  amber: "var(--admin-warning-ink)",
  slate: "var(--admin-neutral)",
  slateLight: "var(--admin-muted-2)",
  line: "var(--admin-line)",
  muted: "var(--admin-muted)",
  grid: "var(--admin-line)",
} as const;

export const AXIS_TICK = { fontSize: 11, fill: CHART_COLORS.muted } as const;

export const TOOLTIP_PROPS = {
  contentStyle: {
    borderRadius: 12,
    border: `1px solid ${CHART_COLORS.line}`,
    boxShadow: "0 8px 24px rgba(15, 27, 51, 0.08)",
    fontSize: 12,
    padding: "8px 12px",
    color: CHART_COLORS.navy,
    backgroundColor: "var(--admin-surface)",
  },
  labelStyle: {
    color: CHART_COLORS.muted,
    fontSize: 11,
    marginBottom: 4,
  },
  itemStyle: {
    color: CHART_COLORS.navy,
    fontSize: 12,
    paddingTop: 2,
    paddingBottom: 2,
  },
} as const;

export const STATUS_COLORS: Record<string, string> = {
  PENDING: CHART_COLORS.amber,
  CONFIRMED: CHART_COLORS.blue,
  READY_FOR_PICKUP: CHART_COLORS.teal,
  IN_PROGRESS: "var(--admin-success-ink)",
  COMPLETED: CHART_COLORS.slate,
  CANCELLED: CHART_COLORS.slateLight,
  REJECTED: CHART_COLORS.red,
};

export const SOURCE_COLORS: Record<string, string> = {
  WEB: CHART_COLORS.navy,
  ADMIN: CHART_COLORS.blue,
  PHONE: CHART_COLORS.teal,
  WALK_IN: CHART_COLORS.amber,
};
