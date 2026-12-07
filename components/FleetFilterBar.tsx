"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Filter } from "lucide-react";

import { usePublicCurrency } from "@/components/PublicCurrency";
import { formatCurrency } from "@/lib/utils";
import { getDict, type Locale } from "@/i18n";

export type FilterOption = { value: string; label: string };

type GroupKey = "category" | "transmission" | "fuel" | "seats";
type Selected = Record<GroupKey, string[]>;

const GROUPS: GroupKey[] = ["category", "transmission", "fuel", "seats"];

export type FleetFilterBarProps = {
  lang: Locale;
  categories: FilterOption[];
  transmissions: FilterOption[];
  fuels: FilterOption[];
  seats: FilterOption[];
  selected: Selected;
  /** Active `maxPrice` from the URL, when the visitor narrowed the budget. */
  maxPrice?: number;
  priceMin: number;
  priceMax: number;
  /** Search context (city, dates, sort…) that must survive a filter change. */
  preserve: Record<string, string>;
};

/** Compact accordion replacing the old sidebar; closed by default. */
export default function FleetFilterBar({
  lang,
  categories,
  transmissions,
  fuels,
  seats,
  selected,
  maxPrice,
  priceMin,
  priceMax,
  preserve,
}: FleetFilterBarProps) {
  const dict = getDict(lang);
  const { currency } = usePublicCurrency();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Selected>(selected);
  const [budget, setBudget] = useState(maxPrice ?? priceMax);

  // The page passes a key derived from the URL, so a navigation remounts this
  // panel with fresh draft values instead of syncing props into state.

  const options: { key: GroupKey; title: string; list: FilterOption[] }[] = [
    { key: "category", title: dict.cars.carType, list: categories },
    { key: "fuel", title: dict.cars.fuelType, list: fuels },
    { key: "transmission", title: dict.cars.transmission, list: transmissions },
    { key: "seats", title: dict.cars.seats, list: seats },
  ];

  const activeCount =
    GROUPS.reduce((total, key) => total + selected[key].length, 0) +
    (maxPrice ? 1 : 0);

  const go = (params: URLSearchParams) => {
    const query = params.toString();
    router.push(`/${lang}/cars${query ? `?${query}` : ""}`);
  };

  const toggle = (key: GroupKey, value: string) => {
    setDraft((current) => {
      const next = new Set(current[key]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return { ...current, [key]: [...next] };
    });
  };

  const apply = () => {
    const params = new URLSearchParams(preserve);
    for (const key of GROUPS) {
      if (draft[key].length > 0) params.set(key, draft[key].join(","));
      else params.delete(key);
    }
    if (budget < priceMax) params.set("maxPrice", String(budget));
    else params.delete("maxPrice");
    params.delete("page");
    go(params);
    setOpen(false);
  };

  const reset = () => {
    const params = new URLSearchParams(preserve);
    for (const key of [...GROUPS, "maxPrice", "page"]) params.delete(key);
    setDraft({ category: [], transmission: [], fuel: [], seats: [] });
    setBudget(priceMax);
    go(params);
  };

  return (
    <div className="public-filter-panel">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="fleet-filters"
        className="flex h-14 w-full items-center gap-2.5 rounded-[14px] border border-[#E5E7EB] bg-white px-4 py-3 text-start shadow-[0_3px_12px_rgba(0,0,0,0.06)] transition-colors hover:border-[#d9dde4] dark:border-line dark:bg-paper dark:hover:border-line-strong"
      >
        <Filter
          className="h-[22px] w-[22px] shrink-0 text-[#F4B000]"
          strokeWidth={2}
          aria-hidden
        />
        <span className="text-[18px] font-bold leading-none text-[#061B34] dark:text-ink">
          {dict.cars.filters}
        </span>
        <span className="inline-flex h-[23px] min-w-[23px] items-center justify-center rounded-full bg-[#FFBF35] px-1 text-[12px] font-bold leading-none text-[#061B34]">
          {activeCount}
        </span>
        <ChevronDown
          className={`ms-auto h-[18px] w-[18px] shrink-0 text-[#061B34] transition-transform duration-200 dark:text-ink ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          id="fleet-filters"
          className="mt-2 rounded-[14px] border border-[#E5E7EB] bg-white p-4 shadow-[0_3px_12px_rgba(0,0,0,0.06)] dark:border-line dark:bg-paper"
        >
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {options.map((group) => (
              <fieldset key={group.key} className="min-w-0">
                <legend className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#536174] dark:text-muted">
                  {group.title}
                </legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {group.list.map((option) => {
                    const checked = draft[group.key].includes(option.value);
                    return (
                      <label
                        key={option.value}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[10px] border px-2.5 text-[12.5px] font-semibold transition-colors ${
                          checked
                            ? "border-[#FFBF35] bg-[#FFF7E4] text-[#061B34] dark:bg-[#1a2f47] dark:text-ink"
                            : "border-[#E5E7EB] text-[#536174] hover:border-[#d9dde4] dark:border-line dark:text-muted dark:hover:border-line-strong"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(group.key, option.value)}
                          className="h-3.5 w-3.5 shrink-0 rounded accent-[#E9A400]"
                        />
                        <span className="truncate">{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {priceMax > priceMin && (
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#536174] dark:text-muted">
                  {dict.cars.budgetMax}
                </span>
                <span className="text-[12.5px] font-bold text-[#061B34] dark:text-ink">
                  {dict.cars.priceUpTo.replace("{price}", formatCurrency(budget, lang, currency))}
                </span>
              </div>
              <input
                type="range"
                min={priceMin}
                max={priceMax}
                step={10}
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                aria-label={dict.cars.budgetMax}
                className="mt-2 h-5 w-full accent-[#E9A400]"
              />
            </div>
          )}

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#EFF1F4] pt-4 dark:border-line">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#E5E7EB] px-4 text-[12.5px] font-semibold text-[#061B34] transition-colors hover:border-[#FFBF35] dark:border-line dark:text-ink"
            >
              {dict.cars.resetShort}
            </button>
            <button
              type="button"
              onClick={apply}
              className="inline-flex h-10 items-center justify-center rounded-[10px] bg-[linear-gradient(180deg,#FFD166,#F4B400)] px-5 text-[12.5px] font-bold text-[#061B34] transition-[filter] hover:brightness-105"
            >
              {dict.cars.applyFilters}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
