import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  CarFront,
  Check,
  ChevronRight,
  Landmark,
  MapPin,
  Mountain,
  Navigation,
  Route,
  ShieldCheck,
  Sun,
  type LucideIcon,
} from "lucide-react";

import type { Locale } from "@/i18n/config";
import type {
  TourismDestinationViewData,
  TourismIcon,
  TourismPlace,
  TourismVehicle,
} from "@/lib/tourism-destination";

const icons: Record<TourismIcon, LucideIcon> = {
  landmark: Landmark,
  mountain: Mountain,
  road: Route,
  sun: Sun,
  car: CarFront,
  calendar: CalendarDays,
  camera: Camera,
  navigation: Navigation,
};

type TourismDestinationViewProps = {
  lang: Locale;
  destinationName: string;
  data: TourismDestinationViewData;
  breadcrumb: {
    home: string;
    destinations: string;
  };
  vehicle?: TourismVehicle;
};

function PlaceCard({ place, variant }: { place: TourismPlace; variant: "sight" | "excursion" }) {
  return (
    <article
      id={place.id}
      className="group min-w-0 scroll-mt-28 overflow-hidden rounded-xl border border-line bg-paper shadow-[var(--shadow-card)]"
    >
      <div
        className={`relative overflow-hidden ${
          variant === "sight" ? "aspect-[16/11]" : "aspect-[4/3]"
        }`}
      >
        <Image
          src={place.image.src}
          alt={place.image.alt}
          fill
          sizes={
            variant === "sight"
              ? "(min-width: 1280px) 240px, (min-width: 768px) 30vw, (min-width: 420px) 45vw, 100vw"
              : "(min-width: 1280px) 320px, (min-width: 640px) 30vw, 100vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="p-3.5">
        <h3 className="text-[17px]! font-[600] leading-[1.4] text-ink md:text-[18px]!">
          {place.name}
        </h3>
        <p className="mt-2 text-[14px]! leading-[1.65] text-muted">{place.description}</p>
      </div>
    </article>
  );
}

export default function TourismDestinationView({
  lang,
  destinationName,
  data,
  breadcrumb,
  vehicle,
}: TourismDestinationViewProps) {
  const isRtl = lang === "ar";

  return (
    <div className="destinations-page bg-cream text-ink dark:bg-cream-2">
      <section className="relative isolate h-[460px] overflow-hidden bg-[#061b35] sm:h-[420px] md:h-[400px]">
        <Image
          src={data.hero.image.src}
          alt={data.hero.image.alt}
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,20,40,0.88),rgba(3,20,40,0.18))] rtl:bg-[linear-gradient(270deg,rgba(3,20,40,0.88),rgba(3,20,40,0.18))]"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-[#031428]/90 to-transparent"
        />

        <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between px-4 pb-7 pt-5 text-white sm:px-6 md:pb-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label={breadcrumb.destinations}
              className="flex flex-wrap items-center gap-2 text-[11px] text-white/65"
            >
              <Link href={`/${lang}`} className="transition-colors hover:text-white">
                {breadcrumb.home}
              </Link>
              <ChevronRight className="h-3 w-3 text-bronze-light rtl:-scale-x-100" aria-hidden />
              <Link
                href={`/${lang}/destinations`}
                className="transition-colors hover:text-white"
              >
                {breadcrumb.destinations}
              </Link>
              <ChevronRight className="h-3 w-3 text-bronze-light rtl:-scale-x-100" aria-hidden />
              <span className="text-bronze-light">{destinationName}</span>
            </nav>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-[500] text-white backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-bronze-light" aria-hidden />
              {data.hero.eyebrow}
            </span>
          </div>

          <div className="max-w-[920px]">
            <h1 className="text-[28px]! font-[600] leading-[1.25] tracking-[-0.02em] sm:text-[34px]! md:text-[clamp(2.5rem,3.05vw,2.75rem)]! rtl:tracking-normal">
              <span className="block text-white">{data.hero.titleLead}</span>
              <span className="mt-1 block text-bronze-light">{data.hero.titleHighlight}</span>
            </h1>
            <p className="mt-3 max-w-[800px] text-[14px]! leading-[1.7] text-white/80 md:mt-4 md:text-[16px]!">
              {data.hero.text}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-background px-4 py-2! sm:px-6">
        <ul
          className={`mx-auto grid w-full max-w-[1440px] grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4 ${
            isRtl ? "rtl:grid-cols-2 lg:rtl:grid-cols-4" : ""
          }`}
        >
          {data.features.map((feature) => {
            const Icon = icons[feature.icon];
            return (
              <li
                key={feature.title}
                className="flex min-h-[88px] items-center gap-3 bg-cream p-4 dark:bg-cream-2"
              >
                <Icon className="h-7 w-7 shrink-0 text-bronze-dark lg:h-8 lg:w-8" aria-hidden />
                <div dir={isRtl ? "rtl" : "ltr"} className="min-w-0 text-start">
                  <h2 className="text-[15px]! font-[600] leading-5 text-ink sm:text-[16px]! lg:text-[17px]!">
                    {feature.title}
                  </h2>
                  <span className="mt-1 block text-[13px] leading-5 text-muted">{feature.text}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mx-auto grid w-full max-w-[1440px] items-start gap-6 px-4 py-7 sm:px-6 md:py-9 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_27%] xl:gap-8">
        <article className="min-w-0">
          <section aria-labelledby="marrakech-intro">
            <h2 id="marrakech-intro" className="sr-only">
              {data.intro.title}
            </h2>
            <div className="grid items-center gap-5 md:grid-cols-[1.15fr_0.85fr] md:gap-7">
              <div className="space-y-0">
                {data.intro.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[16px]! leading-[1.75] text-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
              <figure className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-paper shadow-[var(--shadow-card)]">
                <Image
                  src={data.intro.image.src}
                  alt={data.intro.image.alt}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 768px) 40vw, 100vw"
                  className="object-cover object-center"
                />
              </figure>
            </div>
          </section>

          <section id="visites" aria-labelledby="marrakech-sights" className="mt-9 scroll-mt-28 md:mt-11">
            <span aria-hidden className="mb-2 block h-0.5 w-8 rounded-full bg-bronze" />
            <h2 id="marrakech-sights" className="text-[26px]! font-[600] leading-[1.3] text-ink md:text-[28px]!">
              {data.sights.title}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 md:gap-4 xl:grid-cols-4">
              {data.sights.items.map((place) => (
                <PlaceCard key={place.id} place={place} variant="sight" />
              ))}
            </div>
          </section>

          <section id="excursions" aria-labelledby="marrakech-excursions" className="mt-9 scroll-mt-28 md:mt-11">
            <span aria-hidden className="mb-2 block h-0.5 w-8 rounded-full bg-bronze" />
            <h2 id="marrakech-excursions" className="text-[26px]! font-[600] leading-[1.3] text-ink md:text-[28px]!">
              {data.excursions.title}
            </h2>
            <p className="mt-2 max-w-3xl text-[14px]! leading-[1.7] text-muted">
              {data.excursions.description}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 md:gap-4">
              {data.excursions.items.map((place) => (
                <PlaceCard key={place.id} place={place} variant="excursion" />
              ))}
            </div>
          </section>

          <section id="conseils" aria-labelledby="marrakech-advice" className="mt-9 scroll-mt-28 md:mt-11">
            <span aria-hidden className="mb-2 block h-0.5 w-8 rounded-full bg-bronze" />
            <h2 id="marrakech-advice" className="text-[26px]! font-[600] leading-[1.3] text-ink md:text-[28px]!">
              {data.advice.title}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-4">
              {data.advice.items.map((item) => {
                const Icon = icons[item.icon];
                return (
                  <div key={item.title} className="rounded-xl border border-line bg-paper p-4 shadow-[var(--shadow-card)]">
                    <Icon className="h-6 w-6 text-bronze-dark" aria-hidden />
                    <h3 className="mt-3 text-[16px]! font-[600] leading-[1.45] text-ink md:text-[17px]!">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px]! leading-[1.65] text-muted">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <details className="mt-9 border-t border-line pt-4">
            <summary className="cursor-pointer text-[12px] font-[600] text-muted marker:text-bronze-dark">
              {data.credits.title}
            </summary>
            <p className="mt-3 text-[11px] leading-5 text-muted">{data.credits.note}</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {data.credits.items.map((credit) => (
                <li key={credit.sourceUrl} className="text-[11px] leading-5 text-muted">
                  <span className="font-[600] text-ink">{credit.title}</span>
                  {" · "}
                  {credit.author}
                  {" · "}
                  <a
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                  >
                    {credit.license}
                  </a>
                  {" · "}
                  <a
                    href={credit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                  >
                    Wikimedia Commons
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </article>

        <aside id="reservation" className="min-w-0 space-y-4 scroll-mt-28">
          <div className="overflow-hidden rounded-xl bg-[#061b35] text-white shadow-[0_18px_45px_-30px_rgba(6,27,53,0.9)] ring-1 ring-white/10">
            <div className="p-5">
              <CarFront className="h-6 w-6 text-bronze-light" aria-hidden />
              <h2 className="mt-3 text-[20px]! font-[600] leading-[1.4] text-white">
                {data.booking.title}
              </h2>
              <p className="mt-2 text-[13px]! leading-[1.65] text-white/70">{data.booking.text}</p>
            </div>

            {vehicle ? (
              <div className="px-5 pb-5">
                {vehicle.image ? (
                  <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-lg border border-white/10 bg-white">
                    <Image
                      src={vehicle.image.src}
                      alt={vehicle.image.alt}
                      fill
                      sizes="(min-width: 1024px) 340px, 90vw"
                      className="object-contain p-1.5"
                    />
                  </div>
                ) : null}
                <h3 className="mt-4 text-[17px]! font-[600] leading-[1.4] text-white">{vehicle.name}</h3>
                <p className="mt-1 text-[11px] font-[500] uppercase tracking-[0.1em] text-bronze-light">
                  {vehicle.categoryLabel}
                </p>
                {vehicle.benefits.length > 0 ? (
                  <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
                    {vehicle.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2 text-[13px] leading-5 text-white/85">
                        <Check className="h-4 w-4 shrink-0 text-bronze-light" aria-hidden />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <Link
                  href={`/${lang}/booking?carId=${encodeURIComponent(vehicle.id)}`}
                  className="btn-primary mt-5 w-full"
                >
                  {data.booking.cta}
                  <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
              </div>
            ) : (
              <div className="px-5 pb-5">
                <h3 className="mt-4 text-[17px]! font-[600] text-white">{data.booking.unavailableTitle}</h3>
                <p className="mt-2 text-[13px]! leading-[1.65] text-white/70">{data.booking.unavailableText}</p>
              </div>
            )}

            <div className="px-5 pb-5">
              <Link
                href={`/${lang}/cars`}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-[10px] border border-white bg-white px-5 text-[14px] font-[600] text-[#061b35] transition-colors hover:border-bronze-light hover:bg-bronze-light"
              >
                {data.booking.secondaryCta}
              </Link>
              <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-white/60">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze-light" aria-hidden />
                {data.booking.note}
              </p>
            </div>
          </div>

          <section aria-labelledby="marrakech-articles">
            <h2 id="marrakech-articles" className="mb-3 text-[18px]! font-[600] leading-[1.4] text-ink">
              {data.articles.title}
            </h2>
            <div className="space-y-3">
              {data.articles.items.map((article) => (
                <Link
                  key={article.title}
                  href={article.href}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-paper p-3 shadow-[var(--shadow-card)] transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-bronze"
                >
                  <span className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg bg-cream-2">
                    <Image
                      src={article.image.src}
                      alt={article.image.alt}
                      fill
                      sizes="72px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </span>
                  <span className="min-w-0 flex-1 text-[13px]! font-[600] leading-[1.55] text-ink">
                    {article.title}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-bronze-dark rtl:-scale-x-100" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
