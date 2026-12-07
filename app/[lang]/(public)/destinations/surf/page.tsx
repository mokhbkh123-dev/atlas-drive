import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  Plane,
  ShieldCheck,
  Users,
  Waves,
} from "lucide-react";

import DestinationCard from "@/components/DestinationCard";
import DestinationJsonLd from "@/components/DestinationJsonLd";
import {
  getDestination,
  destinationsForPillar,
} from "@/lib/destination-content";
import {
  DESTINATION_UI,
  EDITORIAL_CYCLE,
  SURF_GUIDE,
} from "@/lib/destination-guides";
import { publicAsset } from "@/lib/site-images";
import { getDict, resolveLocale } from "@/i18n";
import { locales } from "@/i18n/config";

type SurfPageProps = {
  params: Promise<{ lang: string }>;
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: SurfPageProps): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const guide = SURF_GUIDE[lang];
  const path = `/${lang}/destinations/surf`;
  const image = publicAsset("/destinations/surf-hero.jpg");

  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    keywords: guide.keywords,
    alternates: {
      canonical: path,
      languages: Object.fromEntries(
        locales.map((locale) => [locale, `/${locale}/destinations/surf`])
      ),
    },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      url: path,
      images: image ? [{ url: image, alt: dict.destinations.heroImageAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: image ? [image] : undefined,
    },
  };
}

export default async function SurfDestinationPage({ params }: SurfPageProps) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const ui = DESTINATION_UI[lang];
  const guide = SURF_GUIDE[lang];
  const spots = destinationsForPillar(lang, "surf");
  const surfEditorial = EDITORIAL_CYCLE.filter((item) => item.pillar === "surf");
  const heroImage = publicAsset("/destinations/surf-hero.jpg");
  const taghazout = getDestination(lang, "taghazout");
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const canonical = `${baseUrl}/${lang}/destinations/surf`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: dict.navbar.home,
        item: `${baseUrl}/${lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.navbar.destinations,
        item: `${baseUrl}/${lang}/destinations`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.heroTitle,
        item: canonical,
      },
    ],
  };

  return (
    <div className="destinations-page bg-cream text-ink dark:bg-cream-2">
      <DestinationJsonLd data={faqJsonLd} />
      <DestinationJsonLd data={breadcrumbJsonLd} />

      <section className="relative isolate flex min-h-[430px] items-end overflow-hidden bg-forest-deep md:min-h-[590px]">
        {heroImage ? (
          <Image
            src={heroImage}
            alt={taghazout?.imageAlt ?? dict.destinations.heroImageAlt}
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-center"
          />
        ) : (
          <div aria-hidden className="zellige absolute inset-0 -z-20 opacity-70" />
        )}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(3,22,44,0.16),rgba(3,22,44,0.5)_42%,rgba(3,22,44,0.97))]"
        />
        <div className="container-site w-full pb-8 pt-24 text-white md:pb-14">
          <nav
            aria-label={dict.footer.navigation}
            className="flex flex-wrap items-center gap-2 text-xs text-white/65"
          >
            <Link href={`/${lang}`} className="transition-colors hover:text-white">
              {dict.navbar.home}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-bronze-light rtl:-scale-x-100" aria-hidden />
            <Link href={`/${lang}/destinations`} className="transition-colors hover:text-white">
              {dict.navbar.destinations}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-bronze-light rtl:-scale-x-100" aria-hidden />
            <span className="text-bronze-light">{ui.pillarNav}</span>
          </nav>

          <div className="mt-7 max-w-3xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-bronze-light">
              <Waves className="h-4 w-4" aria-hidden />
              Surf & Adventure · 40%
            </p>
            <h1 className="mt-3 text-balance font-display text-[clamp(2.35rem,7vw,5rem)] font-bold leading-[1.02] tracking-[-0.025em]">
              {guide.heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/78 md:text-lg md:leading-8">
              {guide.heroText}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href={`/${lang}/cars`} className="btn-primary">
                {ui.vehicleCta}
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
              </Link>
              <Link href={`/${lang}/destinations/agadir`} className="btn-outline">
                {getDestination(lang, "agadir")?.name}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper dark:bg-cream-2">
        <div className="container-site grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
          {guide.facts.map((fact) => (
            <div key={fact.label} className="px-1 py-5 sm:px-6 sm:py-7">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-bronze-dark">
                {fact.label}
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-ink">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-site py-10 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-14">
          <div>
            <p className="eyebrow">{ui.guideLabel}</p>
            <h2 className="heading-display mt-2 max-w-2xl text-[30px] sm:text-[38px]">
              {ui.surfIntroTitle}
            </h2>
            <p className="mt-5 max-w-3xl text-[15px] leading-8 text-muted md:text-base">
              {guide.intro}
            </p>
            <div className="mt-6 space-y-5">
              {guide.sections.slice(0, 2).map((section) => (
                <section key={section.title}>
                  <h3 className="font-display text-xl font-bold text-ink">{section.title}</h3>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-3 text-[15px] leading-8 text-muted">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets?.length ? (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 text-sm text-ink">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </div>

          <aside className="rounded-2xl border border-bronze/25 bg-bronze/[0.06] p-6">
            <Plane className="h-6 w-6 text-bronze-dark" aria-hidden />
            <h2 className="mt-4 font-display text-xl font-bold text-ink">
              {guide.facts[0]?.label}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted">{guide.facts[0]?.value}</p>
            <Link
              href={`/${lang}/booking`}
              className="btn-primary mt-5 w-full"
            >
              {dict.navbar.book}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
              {ui.equipmentNotice}
            </p>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-10 dark:bg-cream-2 md:py-16">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">40% · Surf</p>
              <h2 className="heading-display mt-2 text-[30px] sm:text-[38px]">{ui.pillarNav}</h2>
              <p className="mt-3 text-[15px] leading-7 text-muted">
                {ui.pillarDescriptions.surf}
              </p>
            </div>
            <Link
              href={`/${lang}/cars?category=Utility`}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-bold text-bronze-dark transition-colors hover:text-ink"
            >
              <CarFront className="h-4 w-4" aria-hidden />
              {ui.vehicleCta}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </div>

          <div className="public-card-grid mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-6">
            {spots.map((spot) => (
              <DestinationCard
                key={spot.slug}
                item={{
                  slug: spot.slug,
                  name: spot.name,
                  tagline: spot.tagline,
                  desc: spot.intro,
                  road: spot.facts[0]?.value ?? "",
                  image: spot.image,
                  imageAlt: spot.imageAlt,
                }}
                lang={lang}
                ctaLabel={ui.explore}
                variant="compact"
              />
            ))}
          </div>

          <div className="mt-6 grid gap-2 text-[11px] leading-5 text-muted sm:grid-cols-2">
            {spots.map((spot) =>
              spot.photoCredit ? (
                <p key={spot.slug}>
                  {spot.name} · {ui.photoCredit}:{" "}
                  {spot.photoCredit.authorUrl ? (
                    <a
                      href={spot.photoCredit.authorUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                    >
                      {spot.photoCredit.author}
                    </a>
                  ) : (
                    spot.photoCredit.author
                  )}{" "}
                  ·{" "}
                  <a
                    href={spot.photoCredit.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                  >
                    {spot.photoCredit.license}
                  </a>{" "}
                  ·{" "}
                  <a
                    href={spot.photoCredit.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                  >
                    Wikimedia Commons
                  </a>{" "}
                  · {spot.photoCredit.changes}
                </p>
              ) : null
            )}
          </div>
        </div>
      </section>

      <section className="container-site py-10 md:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow">{ui.guideLabel}</p>
          <h2 className="heading-display mt-2 text-[30px] sm:text-[38px]">
            7 / 10 / 14 · {ui.pillarNav}
          </h2>
        </div>
        <div className="mt-7 grid gap-5 lg:grid-cols-3">
          {guide.itineraries.map((itinerary) => (
            <article
              key={itinerary.days}
              className="flex flex-col rounded-2xl border border-line bg-paper p-6 shadow-[var(--shadow-card)] dark:bg-cream"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-forest-deep px-3 py-1.5 text-xs font-bold text-bronze-light">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                  {itinerary.days} {lang === "fr" ? "jours" : lang === "ar" ? "أيام" : "days"}
                </span>
                <Compass className="h-5 w-5 text-bronze-dark" aria-hidden />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-ink">{itinerary.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{itinerary.summary}</p>
              <ol className="mt-5 space-y-4 border-t border-line pt-5">
                {itinerary.stops.map((stop) => (
                  <li key={`${stop.day}-${stop.title}`} className="flex gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bronze/12 text-[10px] font-bold text-bronze-dark">
                      {stop.day}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{stop.title}</p>
                      <p className="mt-1 text-xs leading-5 text-muted">{stop.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                href={`/${lang}/booking`}
                className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 pt-6 text-sm font-bold text-bronze-dark transition-colors hover:text-ink"
              >
                {dict.destinations.ctaPrimary}
                <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-paper py-10 dark:bg-cream-2 md:py-16">
        <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
          <div>
            <p className="eyebrow">{ui.guideLabel}</p>
            <h2 className="heading-display mt-2 text-[30px] sm:text-[38px]">
              {ui.surfPracticalTitle}
            </h2>
            <div className="mt-5 space-y-4">
              {guide.sections.slice(2).map((section) => (
                <section key={section.title}>
                  <h3 className="font-display text-xl font-bold text-ink">{section.title}</h3>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-3 text-[15px] leading-8 text-muted">
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets?.length ? (
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 text-sm text-ink">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-cream-2 p-6 dark:bg-cream">
            <Users className="h-6 w-6 text-bronze-dark" aria-hidden />
            <h2 className="mt-4 font-display text-xl font-bold text-ink">{ui.vehicleTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-muted">{ui.mediaNotice}</p>
            <p className="mt-3 text-sm leading-7 text-muted">{ui.vehicleText}</p>
            <p className="mt-4 text-sm leading-7 text-muted">{ui.equipmentNotice}</p>
            <Link href={`/${lang}/contact`} className="btn-dark mt-5 w-full">
              {dict.navbar.contact}
            </Link>
          </div>
        </div>
      </section>

      <section className="container-site py-10 md:py-16" aria-labelledby="surf-faq">
        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
          <div>
            <p className="eyebrow">{ui.guideLabel}</p>
            <h2 id="surf-faq" className="heading-display mt-2 text-[30px] sm:text-[38px]">
              {ui.faqTitle}
            </h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {guide.faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold text-ink marker:hidden">
                  {faq.question}
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-bronze-dark transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl pe-8 text-sm leading-7 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper py-10 dark:bg-cream-2 md:py-14">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">{ui.editorialTitle}</p>
              <h2 className="heading-display mt-2 text-[28px] sm:text-[34px]">
                {ui.editorialTitle}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{ui.editorialText}</p>
            </div>
            <span className="chip">{surfEditorial.length} / 20 · Surf</span>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {surfEditorial.map((item) => (
              <article key={item.id} className="rounded-xl border border-line bg-cream p-4 dark:bg-cream-2">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-bronze-dark">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden />
                  {item.channels.join(" · ")}
                </div>
                <h3 className="mt-3 font-display text-base font-bold leading-6 text-ink">
                  {item.titles[lang]}
                </h3>
                <p className="mt-2 text-xs leading-5 text-muted">{item.summary[lang]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-forest-deep py-12 text-white md:py-16">
        <div aria-hidden className="zellige absolute inset-0 -z-10 opacity-40" />
        <div className="container-site flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow eyebrow-light">{ui.pillarNav}</p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              {dict.destinations.ctaTitle}
            </h2>
            <p className="mt-3 text-sm leading-7 text-white/70">{dict.destinations.ctaText}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href={`/${lang}/booking`} className="btn-primary">
              {dict.destinations.ctaPrimary}
              <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </Link>
            <Link href={`/${lang}/destinations`} className="btn-outline">
              {ui.backToDestinations}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
