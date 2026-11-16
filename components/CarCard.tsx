import Link from "next/link";
import { CarFront, Fuel, Gauge, Users } from "lucide-react";

import { formatCurrency, withSearchContext, type SearchContext } from "@/lib/utils";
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
  imageUrl: string | null;
  imageAlt: string | null;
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

  const specs = [
    { icon: Users, text: dict.cars.seatsCount.replace("{seats}", String(car.seats)) },
    { icon: Gauge, text: tEnum(dict, "transmission", car.transmission) },
    { icon: Fuel, text: tEnum(dict, "fuel", car.fuelType) },
  ];

  return (
    <article className="card-site card-hover group flex h-full flex-col overflow-hidden">
      <Link
        href={detailHref}
        aria-label={`${label} — ${dict.cars.details}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-cream-2 sm:aspect-auto sm:h-[150px] lg:h-[175px]"
      >
        {car.imageUrl ? (
          <img
            src={car.imageUrl}
            alt={car.imageAlt || label}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <CarFront className="h-10 w-10 text-line-strong" aria-hidden />
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-forest-deep/40 to-transparent sm:h-16" aria-hidden />
        <span className="absolute start-2 top-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full border border-white/25 bg-forest-deep/60 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-white backdrop-blur-md sm:start-2.5 sm:top-2.5 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[9.5px] sm:tracking-[0.1em]">
          <span
            className="h-1 w-1 shrink-0 rounded-full sm:h-1.5 sm:w-1.5"
            style={{ backgroundColor: categoryBadgeColor(car.category) }}
            aria-hidden
          />
          <span className="truncate">{tEnum(dict, "category", car.category)}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
        <h3 className="line-clamp-1 text-[12.5px] font-semibold tracking-tight text-ink sm:text-[15px]">
          <Link href={detailHref} className="transition-colors hover:text-bronze-dark">
            {label}
          </Link>
        </h3>

        <ul className="mt-1.5 flex flex-col gap-0.5 text-[10.5px] text-muted sm:mt-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3.5 sm:gap-y-1.5 sm:text-[12px]">
          {specs.map((spec) => (
            <li key={spec.text} className="flex min-w-0 items-center gap-1 sm:gap-1.5">
              <spec.icon className="h-3 w-3 shrink-0 text-bronze-dark/80 sm:h-3.5 sm:w-3.5" aria-hidden />
              <span className="truncate">{spec.text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-2 sm:pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-line pt-1.5 sm:pt-3">
            <p className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-baseline sm:gap-1.5">
              <span className="font-display text-[15px] font-bold leading-none text-ink sm:text-[21px]">
                {formatCurrency(Number(car.dailyPrice), lang)}
              </span>
              <span className="text-[8.5px] font-medium uppercase tracking-[0.04em] text-muted sm:text-[10.5px] sm:tracking-[0.06em]">
                {dict.cars.perDay}
              </span>
            </p>
          </div>

          <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:gap-2">
            <Link
              href={withSearchContext(`/${lang}/booking?carId=${car.id}`, searchContext ?? {})}
              className="btn-dark !min-h-8 !whitespace-nowrap !px-1 !text-[10px] sm:!min-h-9 sm:!px-2.5 sm:!text-[11.5px]"
            >
              {dict.booking.ctaBookNow || dict.cars.bookCta}
            </Link>
            <Link
              href={detailHref}
              className="btn-outline-dark !min-h-8 !whitespace-nowrap !px-1 !text-[10px] sm:!min-h-9 sm:!px-2.5 sm:!text-[11.5px]"
            >
              {dict.cars.details}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
