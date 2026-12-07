import { cn } from "./utils";

export type BadgeTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "navy"
  | "accent";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-admin-neutral/10 text-admin-neutral border-admin-neutral/25",
  success: "bg-admin-success/10 text-admin-success-ink border-admin-success/25",
  warning: "bg-admin-warning/10 text-admin-warning-ink border-admin-warning/25",
  danger: "bg-admin-danger/10 text-admin-danger-ink border-admin-danger/25",
  info: "bg-admin-info/10 text-admin-info-ink border-admin-info/25",
  navy: "bg-admin-gold/10 text-admin-gold-ink border-admin-gold/25",
  accent: "bg-admin-danger/10 text-admin-danger-ink border-admin-danger/25",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONES[tone],
        className
      )}
      {...props}
    />
  );
}
