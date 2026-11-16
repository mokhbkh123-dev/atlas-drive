import Link from "next/link";
import { ArrowRight, Headset, MapPin, ShieldCheck, Wallet } from "lucide-react";

import CarCategories from "@/components/CarCategories";
import DestinationCard from "@/components/DestinationCard";
import FleetGrid from "@/components/FleetGrid";
import HeroCarousel from "@/components/HeroCarousel";
import SearchBar from "@/components/SearchBar";
import { prisma } from "@/lib/prisma";
import { cityFacets, citySelectOptions } from "@/lib/locations";
import { getDict, resolveLocale } from "@/i18n";

const advantageIcons = [ShieldCheck, Wallet, MapPin, Headset];

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2070&auto=format&fit=crop";

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);

  const cars = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
    },
    orderBy: { createdAt: "desc" },
  });

  const cards = cars.map((car) => {
    const image = car.images.find((img) => img.isPrimary) ?? car.images[0];
    return {
      id: car.id,
      slug: car.slug,
      name: car.name,
      brand: car.brand,
      model: car.model,
      category: car.category,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      dailyPrice: car.dailyPrice.toString(),
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt ?? null,
    };
  });

  const createdAt = Object.fromEntries(
    cars.map((car) => [car.id, car.createdAt.toISOString()])
  ) as Record<string, string>;

  const slides = cards
    .filter((car) => car.imageUrl)
    .slice(0, 5)
    .map((car) => ({
      id: car.id,
      imageUrl: car.imageUrl,
      alt: car.imageAlt || car.name || `${car.brand} ${car.model}`,
      name: car.name || `${car.brand} ${car.model}`,
      href: `/${lang}/cars/${car.slug}`,
    }));

  const agencies = await prisma.location.findMany({
    where: { isActive: true },
    select: { id: true, city: true },
  });
  const cityOptions = citySelectOptions(cityFacets(agencies), dict.destinations.items);

  return (
    <div>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="relative isolate overflow-hidden bg-forest-deep">
        <HeroCarousel slides={slides} fallbackImage={HERO_FALLBACK}>
          <div className="container-site relative flex min-h-[360px] items-center py-10 sm:min-h-[400px] lg:min-h-[420px] lg:py-0">
            <div className="relative max-w-[34rem] animate-fade-up">
              <p className="eyebrow eyebrow-light">{dict.home.heroBadge}</p>

              <h1 className="mt-3 max-w-[34rem] text-balance font-display text-[2.1rem] font-bold leading-[1.08] tracking-tight text-white sm:text-[2.6rem] lg:text-[3.25rem] [text-shadow:0_2px_24px_rgba(3,37,29,0.5)]">
                {dict.home.heroTitleLine1}
                <span className="mt-1 block text-bronze-light">
                  {dict.home.heroTitleLine2}
                </span>
              </h1>

              <p className="mt-4 max-w-md text-[14px] leading-6 text-white/85 [text-shadow:0_1px_14px_rgba(3,37,29,0.55)]">
                {dict.home.heroText}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                <Link
                  href={`/${lang}/booking`}
                  className="btn-primary !min-h-10 !px-2.5 !text-[11.5px] sm:!min-h-11 sm:!px-5 sm:!text-[13px]"
                >
                  {dict.home.heroCtaPrimary}
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
                <Link
                  href={`/${lang}/cars`}
                  className="btn-outline !min-h-10 !px-2.5 !text-[11.5px] sm:!min-h-11 sm:!px-5 sm:!text-[13px]"
                >
                  {dict.home.heroCtaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </HeroCarousel>
      </section>

      {/* ----------------------------- Search ------------------------------ */}
      <section className="container-site relative z-20 -mt-10 lg:-mt-11">
        <SearchBar lang={lang} cities={cityOptions} />
      </section>

      {/* --------------------------- Advantages ---------------------------- */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container-site">
          <div className="mx-auto max-w-xl text-center">
            <p className="eyebrow eyebrow-center justify-center">{dict.home.advantagesEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px]">
              {dict.home.advantagesTitle}
            </h2>
            <p className="mt-2 text-[13px] leading-5 text-muted">{dict.home.advantagesText}</p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-3.5">
            {dict.home.advantages.map((advantage, index) => {
              const Icon = advantageIcons[index] ?? ShieldCheck;
              return (
                <div
                  key={advantage.title}
                  className="card-site card-hover flex h-full flex-col p-3.5 sm:p-4"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-bronze/45 text-bronze-dark">
                    <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden />
                  </span>
                  <h3 className="mt-3 text-[13.5px] font-semibold leading-snug text-ink">
                    {advantage.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-5 text-muted">
                    {advantage.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------- Fleet ----------------------------- */}
      <section className="border-y border-line py-8 sm:py-10 lg:py-12">
        <div className="container-site">
          <div className="mb-5 max-w-2xl">
            <p className="eyebrow">{dict.home.fleetEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[32px]">
              {dict.home.fleetTitle}
            </h2>
            <p className="mt-2 text-[13px] leading-6 text-muted">{dict.home.fleetText}</p>
          </div>

          <FleetGrid cars={cards} lang={lang} createdAt={createdAt} />
        </div>
      </section>

      {/* ---------------------------- Categories --------------------------- */}
      <section className="bg-forest-deep py-8 sm:py-10 lg:py-11">
        <CarCategories lang={lang} />
      </section>

      {/* -------------------------- Destinations --------------------------- */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container-site">
          <div className="mb-5 max-w-2xl">
            <p className="eyebrow">{dict.home.destinationsEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[32px]">
              {dict.home.destinationsTitle}
            </h2>
            <p className="mt-2 text-[13px] leading-6 text-muted">{dict.home.destinationsText}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {dict.destinations.items.slice(0, 4).map((item) => (
              <DestinationCard
                key={item.slug}
                item={item}
                lang={lang}
                ctaLabel={dict.destinations.viewDetails}
                variant="compact"
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
