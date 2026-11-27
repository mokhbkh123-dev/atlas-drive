import Link from "next/link";
import { CarFront, UsersRound } from "lucide-react";

import { formatCurrency, withSearchContext, type SearchContext } from "@/lib/utils";
import { getDict, tEnum, type Locale } from "@/i18n";
import type { CarCardData } from "@/components/CarCard";

/**
 * Compact listing card for "Notre Flotte": two per row on phones, the only
 * card that uses object-contain imagery on the neutral tile.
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

  return (
    <article className="public-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#E6E8ED] bg-white shadow-[0_3px_10px_rgba(0,0,0,0.06)] transition-shadow duration-200 hover:shadow-[0_12px_26px_rgba(6,27,53,0.12)] dark:border-line dark:bg-paper">
      <Link
        href={detailHref}
        aria-label={`${label} — ${dict.cars.details}`}
        className="vehicle-card-media vehicle-card-media--listing block w-full min-w-0 bg-[#F8F9FA] p-[6px] dark:bg-cream-2"
      >
        <span className="vehicle-card-frame relative block aspect-[1.45/1] w-full overflow-hidden rounded-[9px]">
          {car.imageUrl ? (
            <img
              src={car.imageUrl}
              alt={car.imageAlt || label}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="vehicle-card-image h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center">
              <CarFront className="h-8 w-8 text-[#c9ced6] dark:text-line-strong" aria-hidden />
            </span>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        <h3 className="line-clamp-1 text-[14px] font-bold leading-[1.25] text-[#061B34] dark:text-ink">
          <Link href={detailHref} className="transition-colors hover:text-[#E9A400]">
            {label}
          </Link>
        </h3>

        <ul className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-[#536174] dark:text-muted">
          <li className="flex min-w-0 items-center gap-[5px]">
            <CarFront className="h-[13px] w-[13px] shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">{tEnum(dict, "category", car.category)}</span>
          </li>
          <li className="flex min-w-0 items-center gap-[5px]">
            <UsersRound className="h-[13px] w-[13px] shrink-0" strokeWidth={2} aria-hidden />
            <span className="truncate">
              {dict.cars.seatsCount.replace("{seats}", String(car.seats))}
            </span>
          </li>
        </ul>

        <p className="mt-1 truncate text-[10.5px] font-medium text-[#536174] min-[360px]:text-[11px] dark:text-muted">
          {tEnum(dict, "transmission", car.transmission)} · {tEnum(dict, "fuel", car.fuelType)}
        </p>

        <div className="mt-auto pt-2">
          <p className="flex min-w-0 items-baseline gap-1 text-[#E9A400]">
            <span className="whitespace-nowrap text-[15px] font-extrabold leading-none min-[375px]:text-[17px]">
              {formatCurrency(Number(car.dailyPrice), lang)}
            </span>
            <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold leading-none min-[375px]:text-[11px]">
              {dict.cars.perDay}
            </span>
          </p>

          <Link
            href={bookHref}
            className="mt-2.5 flex h-[38px] w-full items-center justify-center rounded-[9px] bg-[linear-gradient(180deg,#FFD166,#F4B400)] text-[13px] font-bold text-[#061B34] transition-[filter] hover:brightness-105 md:h-11 md:rounded-[10px] md:text-sm"
          >
            {dict.booking.ctaBookNow || dict.cars.bookCta}
          </Link>
        </div>
      </div>
    </article>
  );
}
