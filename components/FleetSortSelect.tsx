"use client";

import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";

import type { Locale } from "@/i18n";

export type SortOption = { value: string; label: string };

/** URL-driven sort control: the server does the ordering. */
export default function FleetSortSelect({
  lang,
  value,
  options,
  label,
  /** Every current param except `sort` and `page`. */
  baseQuery,
}: {
  lang: Locale;
  value: string;
  options: SortOption[];
  label: string;
  baseQuery: string;
}) {
  const router = useRouter();

  const change = (next: string) => {
    const params = new URLSearchParams(baseQuery);
    if (next === options[0].value) params.delete("sort");
    else params.set("sort", next);
    params.delete("page");
    const query = params.toString();
    router.push(`/${lang}/cars${query ? `?${query}` : ""}`);
  };

  return (
    <label className="inline-flex items-center gap-1.5">
      <span className="hidden text-[11px] font-semibold text-[#536174] min-[375px]:inline sm:text-[11.5px] dark:text-muted">
        {label}
      </span>
      <span className="relative inline-flex">
        <select
          value={value}
          onChange={(event) => change(event.target.value)}
          aria-label={label}
          className="public-sort-select h-9 max-w-[11rem] appearance-none truncate rounded-[10px] border border-[#E5E7EB] bg-white pe-7 ps-2.5 text-[12px] font-semibold text-[#061B34] focus:outline-none dark:border-line dark:bg-paper dark:text-ink"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute end-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#061B34] dark:text-ink"
          aria-hidden
        />
      </span>
    </label>
  );
}
