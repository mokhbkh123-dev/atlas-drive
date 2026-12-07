import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, Car, ChevronDown, Send, ShieldCheck } from "lucide-react";

import AdvantagesSection from "@/components/AdvantagesSection";
import CarCategories from "@/components/CarCategories";
import DestinationCard from "@/components/DestinationCard";
import FleetGrid from "@/components/FleetGrid";
import HeroCarousel from "@/components/HeroCarousel";
import SearchBar from "@/components/SearchBar";
import "@/components/HomeTop.css";
import { prisma } from "@/lib/prisma";
import { findCurrentlyUnavailableCarIds } from "@/lib/booking-availability";
import { pageMetadata } from "@/lib/page-metadata";
import { publicAsset } from "@/lib/site-images";
import { getDict, resolveLocale } from "@/i18n";

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2070&auto=format&fit=crop";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const image = publicAsset("/destinations/surf-hero.jpg");

  return pageMetadata({
    lang,
    path: "",
    title: dict.meta.title,
    description: dict.meta.description,
    image,
    imageAlt: dict.destinations.heroImageAlt,
  });
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);

  const [cars, unavailableCarIds] = await Promise.all([
    prisma.car.findMany({
      where: { status: "PUBLISHED" },
      include: {
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      },
      orderBy: { createdAt: "desc" },
    }),
    findCurrentlyUnavailableCarIds(prisma),
  ]);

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
      dailyPrice1to6: car.dailyPrice1to6 ? car.dailyPrice1to6.toString() : null,
      dailyPrice7plus: car.dailyPrice7plus ? car.dailyPrice7plus.toString() : null,
      imageUrl: image?.url ?? null,
      imageAlt: image?.alt ?? null,
      available: !unavailableCarIds.has(car.id),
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

  const stepIcons = [CalendarDays, Send, ShieldCheck];

  return (
    <div>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="gestcar-home-hero relative isolate overflow-hidden bg-forest-deep">
        <HeroCarousel slides={slides} fallbackImage={HERO_FALLBACK}>
          <div className="home-hero-panel container-site relative flex min-h-[330px] items-start pt-5 pb-9 sm:min-h-[400px] sm:items-center sm:py-10 lg:min-h-[425px] lg:items-start lg:pt-5">
            <div className="home-hero-content relative max-w-[34rem] animate-fade-up lg:max-w-[750px]">
              <p className="home-hero-badge eyebrow eyebrow-light lg:mb-1 lg:text-[15px] lg:tracking-[0.156em] lg:text-[#F2B94B]">
                {dict.home.heroBadge}
              </p>

              <h1 className="home-hero-title mt-3 max-w-[34rem] text-balance font-display text-[2.1rem] font-bold leading-[1.08] tracking-tight text-white sm:text-[2.6rem] lg:mt-0 lg:max-w-[750px] lg:text-[52px] lg:leading-[1.05] xl:text-[58px] 2xl:text-[64px] [text-shadow:0_2px_24px_rgba(6,27,53,0.55)]">
                <span className="lg:hidden">{dict.home.heroTitleLine1}</span>
                <span className="hidden lg:block">{dict.home.heroTitleLine1Desktop}</span>
                <span className="mt-1 block text-bronze-light lg:text-[#F5C46B]">
                  {dict.home.heroTitleLine2}
                </span>
              </h1>

              <p className="home-hero-description mt-4 max-w-md text-[14px] leading-6 text-white/85 sm:text-[15px] lg:max-w-[640px] lg:text-[18px] lg:leading-[1.6] lg:text-[#E2E8F0] 2xl:max-w-[600px] 2xl:text-[19px] [text-shadow:0_1px_14px_rgba(6,27,53,0.6)]">
                {dict.home.heroText}
              </p>

              <div className="home-hero-actions mt-5 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3 lg:flex-nowrap lg:gap-4 2xl:gap-5">
                <Link
                  href={`/${lang}/booking`}
                  className="btn-primary !min-h-10 !px-2.5 !text-[11.5px] sm:!min-h-11 sm:!px-5 sm:!text-[13px] lg:!rounded-xl lg:!border-[#F2B94B] lg:!bg-[#F2B94B] lg:!px-7 lg:!text-[15px] lg:hover:!border-[#F6C969] lg:hover:!bg-[#F6C969] 2xl:!px-9 2xl:!text-[16px]"
                >
                  {dict.home.heroCtaPrimary}
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
                <Link
                  href={`/${lang}/cars`}
                  className="btn-outline !min-h-10 !px-2.5 !text-[11.5px] sm:!min-h-11 sm:!px-5 sm:!text-[13px] lg:!rounded-xl lg:!px-6 lg:!text-[15px] 2xl:!px-8 2xl:!text-[16px]"
                >
                  <Car className="hidden h-4 w-4 lg:inline-block" aria-hidden />
                  {dict.home.heroCtaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </HeroCarousel>
      </section>

      {/* ----------------------------- Search ------------------------------ */}
      <section className="gestcar-home-booking-section home-booking-section relative z-20 mx-auto -mt-10 w-full px-4 sm:px-6 lg:-mt-11 lg:w-[calc(100%_-_64px)] lg:max-w-[1500px] lg:px-0">
        <SearchBar lang={lang} variant="hero" />
      </section>

      {/* --------------------------- Advantages ---------------------------- */}
      <AdvantagesSection
        eyebrow={dict.home.advantagesEyebrow}
        title={dict.home.advantagesTitle}
        subtitle={dict.home.advantagesText}
        items={dict.home.advantages}
      />

      {/* ------------------------------- Fleet ----------------------------- */}
      <section className="border-y border-line py-8 sm:py-10 lg:py-12">
        <div className="container-site">
          <div className="public-section-heading mb-4 max-w-2xl text-center sm:mb-5 sm:text-left">
            <p className="eyebrow">{dict.home.fleetEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[32px]">
              {dict.home.fleetTitle}
            </h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted sm:mt-2">{dict.home.fleetText}</p>
          </div>

          <div className="-mx-2 sm:mx-0">
            <FleetGrid cars={cards} lang={lang} createdAt={createdAt} />
          </div>
        </div>
      </section>

      {/* ---------------------------- Categories --------------------------- */}
      <section className="bg-forest-deep py-8 sm:py-10 lg:py-11">
        <CarCategories lang={lang} />
      </section>

      {/* -------------------------- Destinations --------------------------- */}
      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container-site">
          <div className="public-section-heading mb-5 max-w-2xl">
            <p className="eyebrow">{dict.home.destinationsEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[32px]">
              {dict.home.destinationsTitle}
            </h2>
            <p className="mt-2 text-[13px] leading-6 text-muted">{dict.home.destinationsText}</p>
          </div>

          <div className="public-card-grid grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
          <div className="mt-5 flex justify-end">
            <Link
              href={`/${lang}/destinations`}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-bronze-dark transition-colors hover:text-ink"
            >
              {dict.navbar.destinations}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-line bg-cream-2 py-12 sm:py-16 lg:py-20">
        <div aria-hidden className="paper-grid absolute inset-0 opacity-50" />
        <div className="container-site relative">
          <div className="public-section-heading flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">{dict.home.stepsEyebrow}</p>
              <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[34px]">
                {dict.home.stepsTitle}
              </h2>
              <p className="mt-3 text-[13px] leading-6 text-muted sm:text-sm">
                {dict.home.stepsText}
              </p>
            </div>
            <Link href={`/${lang}/booking`} className="btn-dark shrink-0">
              {dict.home.stepsCta}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>

          <ol className="relative mt-9 grid gap-4 md:grid-cols-3">
            <div
              aria-hidden
              className="absolute inset-x-[16.66%] top-9 hidden h-px bg-bronze/35 md:block"
            />
            {dict.home.steps.map((step, index) => {
              const Icon = stepIcons[index] ?? CalendarDays;
              return (
                <li key={step.title} className="card-site relative p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-bronze/35 bg-bronze-soft text-bronze-dark">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-display text-2xl font-bold text-bronze/55">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{step.desc}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container-site grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="public-section-heading lg:pt-2">
            <p className="eyebrow">{dict.home.faqEyebrow}</p>
            <h2 className="heading-display mt-2 text-[26px] sm:text-[30px] lg:text-[34px]">
              {dict.home.faqTitle}
            </h2>
            <p className="mt-3 max-w-md text-[13px] leading-6 text-muted sm:text-sm">
              {dict.home.faqText}
            </p>
            <Link
              href={`/${lang}/faq`}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-bronze-dark transition-colors hover:text-ink"
            >
              {dict.home.faqCta}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>

          <div className="space-y-3">
            {dict.faq.questions.map((faq) => (
              <details key={faq.q} className="card-site group px-5 py-4 open:border-bronze/40 sm:px-6 sm:py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <span className="text-sm font-semibold text-ink sm:text-base">{faq.q}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-bronze-dark transition-transform duration-300 group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="mt-3 pe-7 text-sm leading-7 text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="public-cta-section pb-12 sm:pb-16 lg:pb-20">
        <div className="container-site">
          <div className="relative overflow-hidden rounded-2xl bg-forest-deep px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
            <div aria-hidden className="zellige absolute inset-0 opacity-40" />
            <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="heading-display text-balance text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                  {dict.home.ctaTitle}
                </h2>
                <p className="mt-3 text-sm leading-7 text-white/70 sm:text-base">
                  {dict.home.ctaText}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={`/${lang}/booking`} className="btn-primary">
                  {dict.home.heroCtaPrimary}
                  <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
                <Link href={`/${lang}/contact`} className="btn-outline">
                  {dict.home.ctaSecondary}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
