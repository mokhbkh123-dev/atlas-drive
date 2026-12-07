import Link from "next/link";
import { CalendarDays, Car, ListChecks } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { cn } from "@/components/admin/ui";

export type ReservationTab = "list" | "agenda" | "vehicles";

const TAB_KEYS: { key: ReservationTab; icon: LucideIcon }[] = [
  { key: "list", icon: ListChecks },
  { key: "agenda", icon: CalendarDays },
  { key: "vehicles", icon: Car },
];

export default function ReservationTabs({
  lang,
  active,
  hrefs,
}: {
  lang: Locale;
  active: ReservationTab;
  hrefs: Record<ReservationTab, string>;
}) {
  const t = getDict(lang).reservations.management.tabs;

  return (
    <nav
      aria-label={getDict(lang).reservations.management.title}
      className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-admin-line bg-admin-surface p-1 shadow-[var(--admin-shadow-card)]"
    >
      {TAB_KEYS.map(({ key, icon: Icon }) => {
        const isActive = key === active;
        return (
          <Link
            key={key}
            href={hrefs[key]}
            aria-current={isActive ? "page" : undefined}
            scroll={false}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-lg px-3.5 text-[12.5px] font-semibold transition-colors sm:px-4",
              isActive
                ? "bg-[linear-gradient(90deg,#f7d97d,#e6b94e,#d4a11f)] text-admin-on-gold shadow-[0_8px_18px_-10px_rgba(212,161,31,0.9)]"
                : "text-admin-muted hover:bg-admin-bg hover:text-admin-ink"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">{t[key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
