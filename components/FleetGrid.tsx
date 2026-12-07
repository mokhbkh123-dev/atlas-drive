"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ListFilter, SlidersHorizontal } from "lucide-react";

import FleetListingCard from "@/components/FleetListingCard";
import { getDict, type Locale } from "@/i18n";
import { type SearchContext } from "@/lib/utils";
import { type CarCardData } from "@/components/CarCard";

type SortKey = "newest" | "priceAsc" | "priceDesc" | "name";

/**
 * Fleet grid with client-side ordering. There is no popularity metric in the
 * database, so the sort options are limited to what the data really supports.
 */
export default function FleetGrid({
  cars,
  lang,
  createdAt,
  searchContext,
}: {
  cars: CarCardData[];
  lang: Locale;
  /** Creation dates keyed by car id, used by the `newest` ordering. */
  createdAt?: Record<string, string>;
  /** Period and city from the search bar, forwarded to each card link. */
  searchContext?: SearchContext;
}) {
  const dict = getDict(lang);

  const [sort, setSort] = useState<SortKey>("newest");

  const sorted = useMemo(() => {
    const list = [...cars];
    switch (sort) {
      case "priceAsc":
        return list.sort((a, b) => Number(a.dailyPrice) - Number(b.dailyPrice));
      case "priceDesc":
        return list.sort((a, b) => Number(b.dailyPrice) - Number(a.dailyPrice));
      case "name":
        return list.sort((a, b) =>
          (a.name || `${a.brand} ${a.model}`).localeCompare(b.name || `${b.brand} ${b.model}`)
        );
      default:
        return list.sort((a, b) =>
          String(createdAt?.[b.id] ?? "").localeCompare(String(createdAt?.[a.id] ?? ""))
        );
    }
  }, [cars, sort, createdAt]);

  const options: { value: SortKey; label: string }[] = [
    { value: "newest", label: dict.cars.sortNewest },
    { value: "priceAsc", label: dict.cars.sortPriceAsc },
    { value: "priceDesc", label: dict.cars.sortPriceDesc },
    { value: "name", label: dict.common.sortByName },
  ];

  return (
    <div>
      <div className="mb-3 flex min-w-0 flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
        <Link
          href={`/${lang}/cars`}
          className="btn-outline-dark inline-flex items-center gap-2 !min-h-9 !text-[11.5px] md:!min-h-11 md:!text-sm"
        >
          <ListFilter className="h-3.5 w-3.5" aria-hidden />
          {dict.cars.filter}
        </Link>

        <label className="flex min-w-0 items-center gap-2 text-[11.5px] text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-bronze-dark" aria-hidden />
          <span className="hidden font-semibold min-[360px]:inline">{dict.cars.sortBy}</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="field !min-h-9 !w-auto !min-w-0 !py-1 !text-[11.5px] md:!min-h-11 md:!text-sm"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {sorted.length === 0 ? (
        <p className="card-site p-10 text-center text-sm text-muted">{dict.cars.empty}</p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {sorted.map((car, index) => (
            <FleetListingCard
              key={car.id}
              car={car}
              lang={lang}
              eager={index < 3}
              searchContext={searchContext}
            />
          ))}
        </div>
      )}

      <div className="mt-5 flex justify-center lg:justify-end">
        <Link
          href={`/${lang}/cars`}
          className="btn-outline-dark inline-flex items-center gap-2 !min-h-9 !text-[11.5px] md:!min-h-11 md:!text-sm"
        >
          {dict.home.fleetSeeAll}
          <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
