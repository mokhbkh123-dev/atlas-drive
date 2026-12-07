import Link from "next/link";
import {
  CalendarDays,
  CarFront,
  Fuel,
  Gauge,
  Info,
  SlidersHorizontal,
  Users,
  UsersRound,
} from "lucide-react";

import { withSearchContext, type SearchContext } from "@/lib/utils";
import { PublicPrice } from "@/components/PublicCurrency";
import { categoryBadgeColor } from "@/lib/category-styles";
import { getDict, tEnum, type Locale } from "@/i18n";

export type CarCardData = {
  id: string;
  slug: string;
  name: string | null;
  brand: string;
  model: string;
  category: string;
  transmission: string;
  fuelType: string;
  seats: number;
  dailyPrice: string | number;
  dailyPrice1to6?: string | number | null;
  dailyPrice7plus?: string | number | null;
  imageUrl: string | null;
  imageAlt: string | null;
  available: boolean;
};

/** Fleet card used on the home page and the cars listing (cream theme). */
export default function CarCard({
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

  // Calculate tiered prices: dailyPrice is stored in EUR
  const dailyPriceEUR = Number(car.dailyPrice);
  const dailyPrice1to6EUR = car.dailyPrice1to6 != null ? Number(car.dailyPrice1to6) : dailyPriceEUR;
  const dailyPrice7plusEUR = car.dailyPrice7plus != null ? Number(car.dailyPrice7plus) : dailyPriceEUR;

  const specs = [
    {
      icon: UsersRound,
      desktopIcon: Users,
      text: dict.cars.seatsCount.replace("{seats}", String(car.seats)),
    },
    {
      icon: SlidersHorizontal,
      desktopIcon: Gauge,
      text: tEnum(dict, "transmission", car.transmission),
    },
    { icon: Fuel, desktopIcon: Fuel, text: tEnum(dict, "fuel", car.fuelType) },
  ];

  return (
    <article className="card-site card-hover group flex h-full min-w-0 flex-col overflow-hidden max-sm:rounded-[14px] max-sm:shadow-[0_4px_14px_rgba(6,27,53,0.08)]">
      <Link
        href={detailHref}
        aria-label={`${label} — ${dict.cars.details}`}
        className="vehicle-card-media relative block aspect-[4/3] w-full overflow-hidden bg-cream-2 sm:aspect-auto sm:h-[150px] lg:h-[175px]"
      >
        {car.imageUrl ? (
          <img
            src={car.imageUrl}
            alt={car.imageAlt || label}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="vehicle-card-image h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04] sm:object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <CarFront className="h-10 w-10 text-line-strong" aria-hidden />
          </span>
        )}
        <span
          className="absolute inset-x-0 bottom-0 hidden h-16 bg-gradient-to-t from-forest-deep/40 to-transparent sm:block"
          aria-hidden
        />
        <span className="absolute start-1.5 top-1.5 inline-flex max-w-[calc(100%-5.25rem)] items-center gap-1 rounded-full border border-white/10 bg-[#1d3347]/95 px-1.5 py-[3px] text-[8px] font-bold uppercase tracking-[0.06em] text-white backdrop-blur-md sm:start-2.5 sm:top-2.5 sm:max-w-[calc(100%-7rem)] sm:gap-1.5 sm:border-white/25 sm:bg-forest-deep/60 sm:px-2.5 sm:py-1 sm:text-[9.5px] sm:tracking-[0.1em]">
          <span
            className="hidden h-1 w-1 shrink-0 rounded-full sm:block sm:h-1.5 sm:w-1.5"
            style={{ backgroundColor: categoryBadgeColor(car.category) }}
            aria-hidden
          />
          <span className="h-1 w-1 shrink-0 rounded-full bg-[#c99531] sm:hidden" aria-hidden />
          <span className="truncate">{tEnum(dict, "category", car.category)}</span>
        </span>
        <span
          className={`absolute end-1.5 top-1.5 inline-flex items-center gap-1 rounded-full border px-1.5 py-[3px] text-[8px] font-bold backdrop-blur-md sm:end-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[9.5px] ${
            car.available
              ? "border-emerald-200/70 bg-white/90 text-emerald-700 dark:border-emerald-400/30 dark:bg-paper/90 dark:text-emerald-300"
              : "border-red-200/70 bg-white/90 text-red-700 dark:border-red-400/30 dark:bg-paper/90 dark:text-red-300"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              car.available ? "bg-emerald-500" : "bg-red-500"
            }`}
            aria-hidden
          />
          {tEnum(dict, "operationalStatus", car.available ? "AVAILABLE" : "UNAVAILABLE")}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-2 max-[359px]:px-[7px] sm:p-3.5">
        <h3 className="line-clamp-1 text-[14px] font-bold leading-tight tracking-tight text-ink max-sm:text-[var(--fleet-ink)] sm:text-[15px] sm:font-semibold">
          <Link href={detailHref} className="transition-colors hover:text-bronze-dark">
            {label}
          </Link>
        </h3>

        <ul className="mt-1 flex min-w-0 flex-row flex-nowrap items-center gap-1 text-[clamp(8.5px,2.45vw,10.5px)] leading-none text-ink max-sm:tracking-[-0.01em] max-[359px]:gap-0.5 sm:mt-2.5 sm:flex-wrap sm:gap-x-3.5 sm:gap-y-1.5 sm:text-[12px] sm:text-muted">
          {specs.map((spec, index) => (
            <li
              key={spec.text}
              className={`flex min-w-0 items-center gap-px sm:gap-1.5 ${
                index > 0
                  ? "border-s border-line-strong ps-0.5 max-[359px]:ps-px sm:border-0 sm:ps-0"
                  : ""
              }`}
            >
              <spec.icon
                className="h-[11px] w-[11px] shrink-0 text-[var(--fleet-spec-icon)] max-[359px]:h-[9.5px] max-[359px]:w-[9.5px] sm:hidden"
                strokeWidth={2}
                aria-hidden
              />
              <spec.desktopIcon
                className="hidden h-3.5 w-3.5 shrink-0 text-bronze-dark/80 sm:block"
                aria-hidden
              />
              <span className="whitespace-nowrap max-sm:text-[var(--fleet-ink)]">{spec.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-1.5 sm:pt-4">
          {/* Tiered Pricing Display */}
          <div className="flex min-w-0 items-center border-t border-line pt-1.5 sm:pt-3">
            <div className="flex-1 min-w-0 rounded-[10px] bg-muted/20 p-1.5 sm:p-2 text-center">
              <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-muted">
                {dict.cars.pricing1to6}
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-0.5">
                <span className="whitespace-nowrap font-display text-[14px] font-extrabold leading-none text-ink">
                  <PublicPrice amount={dailyPrice1to6EUR} lang={lang} />
                </span>
                <span className="whitespace-nowrap text-[9px] font-semibold text-muted">
                  {dict.cars.perDayShort}
                </span>
              </p>
            </div>
            <div className="flex-1 min-w-0 rounded-[10px] bg-bronze p-1.5 sm:p-2 text-center">
              <p className="text-[8px] font-bold uppercase tracking-[0.08em] text-ink/80">
                {dict.cars.pricing7plus}
              </p>
              <p className="mt-0.5 flex items-center justify-center gap-0.5">
                <span className="whitespace-nowrap font-display text-[14px] font-extrabold leading-none text-ink">
                  <PublicPrice amount={dailyPrice7plusEUR} lang={lang} />
                </span>
                <span className="whitespace-nowrap text-[9px] font-semibold text-ink/80">
                  {dict.cars.perDayShort}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-1.5 flex flex-col gap-1.5 sm:mt-3 sm:grid sm:grid-cols-2 sm:gap-2">
            {car.available ? (
              <Link
                href={withSearchContext(`/${lang}/booking?carId=${car.id}`, searchContext ?? {})}
                className="btn-dark vehicle-book-button inline-flex items-center justify-center gap-1.5 !min-h-8 !whitespace-nowrap !px-1 !text-[10px] max-sm:!min-h-[34px] max-sm:!rounded-[10px] max-sm:!text-[11px] sm:!min-h-9 md:!min-h-11 sm:!px-2.5 sm:!text-[11.5px] md:!text-sm"
              >
                <CalendarDays className="h-3 w-3 shrink-0 sm:hidden" aria-hidden />
                {dict.booking.ctaBookNow || dict.cars.bookCta}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="btn-dark vehicle-book-button inline-flex cursor-not-allowed items-center justify-center gap-1.5 !min-h-8 !whitespace-nowrap !px-1 !text-[10px] opacity-50 max-sm:!min-h-[34px] max-sm:!rounded-[10px] max-sm:!text-[11px] sm:!min-h-9 md:!min-h-11 sm:!px-2.5 sm:!text-[11.5px] md:!text-sm"
              >
                <CalendarDays className="h-3 w-3 shrink-0 sm:hidden" aria-hidden />
                {dict.booking.ctaBookNow || dict.cars.bookCta}
              </span>
            )}
            <Link
              href={detailHref}
              className="btn-outline-dark inline-flex items-center justify-center gap-1.5 !min-h-8 !whitespace-nowrap !px-1 !text-[10px] max-sm:!min-h-[34px] max-sm:!rounded-[10px] max-sm:!border-[#c99531]/60 max-sm:!bg-white max-sm:!text-[11px] max-sm:!text-[#061b35] sm:!min-h-9 md:!min-h-11 sm:!px-2.5 sm:!text-[11.5px] md:!text-sm"
            >
              <Info className="h-3 w-3 shrink-0 text-[#c99531] sm:hidden" aria-hidden />
              {dict.cars.details}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
