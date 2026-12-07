"use client";

import Link from "next/link";
import {
  CarFront,
  UsersRound,
  ShieldCheck,
  Baby,
  UserPlus,
  Car,
  ChevronRight,
} from "lucide-react";

import { withSearchContext, type SearchContext } from "@/lib/utils";
import { PublicPrice } from "@/components/PublicCurrency";
import { getDict, tEnum, type Locale } from "@/i18n";
import type { CarCardData } from "@/components/CarCard";

/**
 * New Fleet Listing Card for "Découvrez nos véhicules" section
 * Features: dual pricing blocks, vehicle condition, 4 advantages with icons
 * Responsive: 3/row desktop, 2/row tablet, 1-2/row mobile
 */
export default function FleetListingCard({
  car,
  lang,
  eager = false,
  searchContext,
}: {
  car: CarCardData;
  lang: Locale;
  eager?: boolean;
  searchContext?: SearchContext;
}) {
  const dict = getDict(lang);
  const label = car.name || `${car.brand} ${car.model}`;
  const detailHref = withSearchContext(`/${lang}/cars/${car.slug}`, searchContext ?? {});
  const bookHref = withSearchContext(`/${lang}/booking?carId=${car.id}`, searchContext ?? {});

  // Calculate prices: dailyPrice is stored in EUR, converted to display currency
  const dailyPriceEUR = Number(car.dailyPrice);
  const dailyPrice1to6EUR = car.dailyPrice1to6 != null ? Number(car.dailyPrice1to6) : dailyPriceEUR;
  const dailyPrice7plusEUR = car.dailyPrice7plus != null ? Number(car.dailyPrice7plus) : dailyPriceEUR;

  return (
    <article className="fleet-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#E6E8ED] bg-white shadow-[0_3px_10px_rgba(0,0,0,0.06)] transition-all duration-200 hover:shadow-[0_12px_26px_rgba(6,27,53,0.12)] dark:border-line dark:bg-paper">
      {/* Vehicle Image */}
      <Link
        href={detailHref}
        aria-label={`${label} — ${dict.cars.details}`}
        className="fleet-card-media block w-full min-w-0 bg-[#F8F9FA] p-2 dark:bg-cream-2"
      >
        <span className="fleet-card-frame relative block aspect-[4/3] w-full overflow-hidden rounded-[10px]">
          {car.imageUrl ? (
            <img
              src={car.imageUrl}
              alt={car.imageAlt || label}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="fleet-card-image h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center">
              <CarFront className="h-10 w-10 text-[#c9ced6] dark:text-line-strong" aria-hidden />
            </span>
          )}
        </span>
        {/* Availability badge */}
        <span
          className={`absolute end-2 top-2 inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold backdrop-blur-md ${
            car.available
              ? "border-emerald-200/70 bg-white/90 text-emerald-700 dark:border-emerald-400/30 dark:bg-paper/90 dark:text-emerald-300"
              : "border-red-200/70 bg-white/90 text-red-700 dark:border-red-400/30 dark:bg-paper/90 dark:text-red-300"
          }`}
        >
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              car.available ? "bg-emerald-500" : "bg-red-500"
            }`}
            aria-hidden
          />
          {tEnum(dict, "operationalStatus", car.available ? "AVAILABLE" : "UNAVAILABLE")}
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {/* Vehicle Name */}
        <h3 className="line-clamp-1 text-[15px] font-bold leading-[1.25] text-[#061B34] dark:text-ink">
          <Link href={detailHref} className="transition-colors hover:text-[#E9A400]">
            {label}
          </Link>
        </h3>

        {/* Vehicle Condition */}
        <p className="mt-1.5 text-[12px] font-medium text-[#E9A400] dark:text-bronze-light">
          {dict.cars.vehicleCondition}
        </p>

        {/* Specs Row */}
        <ul className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-[#536174] dark:text-muted">
          <li className="flex min-w-0 items-center gap-[6px]">
            <UsersRound className="h-[14px] w-[14px] shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">{dict.cars.seatsCount.replace("{seats}", String(car.seats))}</span>
          </li>
          <li className="flex min-w-0 items-center gap-[6px]">
            <CarFront className="h-[14px] w-[14px] shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">{tEnum(dict, "transmission", car.transmission)}</span>
          </li>
          <li className="flex min-w-0 items-center gap-[6px]">
            <CarFront className="h-[14px] w-[14px] shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">{tEnum(dict, "fuel", car.fuelType)}</span>
          </li>
        </ul>

        {/* Advantages with Icons */}
        <ul className="mt-3 flex min-w-0 flex-col gap-2" role="list" aria-label={dict.cars.whyChooseHeading || "Avantages inclus"}>
          <li className="flex items-center gap-2 text-[11px] font-medium text-[#536174] dark:text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#E9A400] dark:text-bronze-light" aria-hidden />
            <span>{dict.cars.advantageInsurance}</span>
          </li>
          <li className="flex items-center gap-2 text-[11px] font-medium text-[#536174] dark:text-muted">
            <Baby className="h-4 w-4 shrink-0 text-[#E9A400] dark:text-bronze-light" aria-hidden />
            <span>{dict.cars.advantageBabySeat}</span>
          </li>
          <li className="flex items-center gap-2 text-[11px] font-medium text-[#536174] dark:text-muted">
            <UserPlus className="h-4 w-4 shrink-0 text-[#E9A400] dark:text-bronze-light" aria-hidden />
            <span>{dict.cars.advantageSecondDriver}</span>
          </li>
          <li className="flex items-center gap-2 text-[11px] font-medium text-[#536174] dark:text-muted">
            <Car className="h-4 w-4 shrink-0 text-[#E9A400] dark:text-bronze-light" aria-hidden />
            <span>{dict.cars.advantageRoofBars}</span>
          </li>
        </ul>

        {/* Dual Pricing Blocks */}
        <div className="mt-auto pt-3 flex min-w-0 flex-col sm:flex-row gap-2">
          {/* 1-6 Days Block - Light Gray */}
          <div className="fleet-price-block flex-1 min-w-0 rounded-[10px] bg-[#F3F4F6] p-2.5 sm:p-3 text-center dark:bg-line">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#536174] dark:text-muted">
              {dict.cars.pricing1to6}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1">
              <span className="whitespace-nowrap font-display text-[20px] font-extrabold leading-none text-[#061B34] dark:text-ink">
                <PublicPrice amount={dailyPrice1to6EUR} lang={lang} />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-[#536174] dark:text-muted">
                {dict.cars.perDayShort}
              </span>
            </p>
          </div>

          {/* 7+ Days Block - Gold */}
          <div className="fleet-price-block flex-1 min-w-0 rounded-[10px] bg-[#E9A400] p-2.5 sm:p-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#061B34]/80">
              {dict.cars.pricing7plus}
            </p>
            <p className="mt-1 flex items-center justify-center gap-1">
              <span className="whitespace-nowrap font-display text-[20px] font-extrabold leading-none text-[#061B34]">
                <PublicPrice amount={dailyPrice7plusEUR} lang={lang} />
              </span>
              <span className="whitespace-nowrap text-[11px] font-semibold text-[#061B34]/80">
                {dict.cars.perDayShort}
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex min-w-0 flex-col sm:flex-row gap-2">
          {car.available ? (
            <Link
              href={bookHref}
              className="btn-dark fleet-card-btn flex-1 inline-flex items-center justify-center gap-1.5 !min-h-10 !rounded-[10px] !text-sm font-bold"
            >
              <ChevronRight className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden />
              {dict.booking.ctaBookNow || dict.cars.bookCta}
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="btn-dark fleet-card-btn flex-1 inline-flex cursor-not-allowed items-center justify-center gap-1.5 !min-h-10 !rounded-[10px] !text-sm font-bold opacity-50"
            >
              <ChevronRight className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden />
              {dict.booking.ctaBookNow || dict.cars.bookCta}
            </span>
          )}
          <Link
            href={detailHref}
            className="btn-outline-dark fleet-card-btn flex-1 inline-flex items-center justify-center gap-1.5 !min-h-10 !rounded-[10px] !text-sm font-bold"
          >
            {dict.cars.details}
            <ChevronRight className="h-4 w-4 shrink-0 rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}