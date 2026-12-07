import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CarFront, Compass, Info, MapPin, Waves } from "lucide-react";

import { PublicPrice } from "@/components/PublicCurrency";
import type { Locale } from "@/i18n/config";
import type { DestinationContent } from "@/lib/destination-content";
import type { DestinationUi } from "@/lib/destination-guides";

export type DestinationIndexCar = {
  id: string;
  slug: string;
  name: string;
  category: string;
  dailyPrice: string;
};

const factIcons = [MapPin, Compass, Info];

type DestinationIndexCardProps = {
  destination: DestinationContent;
  displayName: string;
  description: string;
  image: string | null;
  cars: DestinationIndexCar[];
  lang: Locale;
  ui: DestinationUi;
  perDay: string;
  emptyCars: string;
  priority?: boolean;
};

export default function DestinationIndexCard({
  destination,
  displayName,
  description,
  image,
  cars,
  lang,
  ui,
  perDay,
  emptyCars,
  priority = false,
}: DestinationIndexCardProps) {
  const bookingHref = cars[0] ? `/${lang}/booking?carId=${cars[0].id}` : `/${lang}/booking`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_8px_28px_rgba(6,27,53,0.06)] transition-[border-color,box-shadow] duration-300 hover:border-bronze/60 hover:shadow-[0_14px_36px_rgba(6,27,53,0.1)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-forest-deep">
        {image ? (
          <Image
            src={image}
            alt={destination.imageAlt}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
            quality={75}
            preload={priority}
            className="object-cover"
          />
        ) : (
          <div aria-hidden className="zellige absolute inset-0 opacity-60" />
        )}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,27,53,0.03)_25%,rgba(6,27,53,0.86)_100%)]"
        />

        {destination.pillar === "surf" ? (
          <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-bronze px-3 py-1.5 text-[10px] font-bold text-bronze-foreground shadow-sm">
            <Waves className="h-3.5 w-3.5" aria-hidden />
            {ui.surfBadge}
          </span>
        ) : null}

        <div className="absolute inset-0 flex items-end justify-between gap-3 p-5 text-white">
          <span className="min-w-0">
            <h2 className="font-display text-[25px] font-bold leading-tight">{displayName}</h2>
            <span className="mt-1 block truncate text-[11px] font-medium text-white/75">
              {destination.tagline}
            </span>
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-3 min-h-[72px] text-[13px] leading-6 text-muted">
          {description}
        </p>

        <dl className="mt-5 space-y-2.5 border-y border-line py-4">
          {destination.facts.slice(0, 3).map((fact, index) => {
            const Icon = factIcons[index] ?? Info;
            return (
              <div key={`${fact.label}-${fact.value}`} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
                <div className="min-w-0">
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="text-[12px] font-medium leading-5 text-ink">{fact.value}</dd>
                </div>
              </div>
            );
          })}
        </dl>

        <div className="mt-5">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.1em] text-bronze-dark">
            {ui.recommendedTitle}
          </h3>
          {cars.length > 0 ? (
            <ul className="mt-2 divide-y divide-line/70">
              {cars.map((car) => (
                <li key={car.id}>
                  <Link
                    href={`/${lang}/cars/${car.slug}`}
                    className="group/car flex min-h-11 items-center justify-between gap-3 py-1.5 text-ink outline-none transition-colors hover:text-bronze-dark focus-visible:rounded focus-visible:ring-2 focus-visible:ring-bronze/40"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <CarFront className="h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
                      <span className="truncate text-[13px] font-semibold">{car.name}</span>
                    </span>
                    <span className="shrink-0 text-[12px] font-bold text-bronze-dark">
                      <PublicPrice amount={car.dailyPrice} lang={lang} />
                      <span className="ms-1 text-[10px] font-normal text-muted">/ {perDay}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs leading-5 text-muted">{emptyCars}</p>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <Link
            href={`/${lang}/cars`}
            className="inline-flex min-h-10 items-center gap-1.5 text-[12px] font-bold text-bronze-dark outline-none transition-colors hover:text-ink focus-visible:rounded focus-visible:ring-2 focus-visible:ring-bronze/40"
          >
            {ui.allCars}
            <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          </Link>
          <Link
            href={bookingHref}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-forest px-4 text-[12px] font-bold text-white outline-none transition-colors hover:bg-forest-soft focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2"
          >
            {ui.book}
          </Link>
        </div>
      </div>
    </article>
  );
}
