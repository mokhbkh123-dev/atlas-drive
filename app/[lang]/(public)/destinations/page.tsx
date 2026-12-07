import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, Info } from "lucide-react";

import DestinationIndexCard, {
  type DestinationIndexCar,
} from "@/components/destinations/DestinationIndexCard";
import DestinationJsonLd from "@/components/DestinationJsonLd";
import {
  DESTINATION_SLUGS,
  getDestination,
  type DestinationContent,
  type DestinationSlug,
} from "@/lib/destination-content";
import { DESTINATION_INDEX_TEXT, DESTINATION_UI } from "@/lib/destination-guides";
import { prisma } from "@/lib/prisma";
import { publicAsset } from "@/lib/site-images";
import { getDict, resolveLocale } from "@/i18n";
import { defaultLocale, locales } from "@/i18n/config";

const FEATURED_DESTINATIONS: DestinationSlug[] = [
  "agadir",
  "marrakech",
  "taghazout",
  "tamraght",
  "imsouane",
  "aourir",
  "essaouira",
  "sidi-kaouki",
];

type DestinationsPageProps = {
  params: Promise<{ lang: string }>;
};

function recommendedCars(
  destination: DestinationContent,
  cars: DestinationIndexCar[]
): DestinationIndexCar[] {
  const preferred = cars.filter((car) => car.category === destination.recommendedCategory);
  const remaining = cars.filter((car) => car.category !== destination.recommendedCategory);
  return [...preferred, ...remaining].slice(0, 3);
}

export async function generateMetadata({ params }: DestinationsPageProps): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const ui = DESTINATION_UI[lang];
  const path = `/${lang}/destinations`;
  const image = publicAsset("/destinations/surf-hero.jpg");
  const title = ui.indexMetaTitle;
  const description = ui.indexMetaDescription;

  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        ...Object.fromEntries(locales.map((locale) => [locale, `/${locale}/destinations`])),
        "x-default": `/${defaultLocale}/destinations`,
      },
    },
    openGraph: {
      type: "website",
      locale: lang === "ar" ? "ar_MA" : lang === "en" ? "en_GB" : "fr_FR",
      siteName: "Nombre Cars",
      title,
      description,
      url: path,
      images: image ? [{ url: image, alt: dict.destinations.heroImageAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function DestinationsPage({ params }: DestinationsPageProps) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const ui = DESTINATION_UI[lang];
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  const orderedSlugs = [
    ...FEATURED_DESTINATIONS,
    ...DESTINATION_SLUGS.filter((slug) => !FEATURED_DESTINATIONS.includes(slug)),
  ];
  const destinations = orderedSlugs
    .map((slug) => getDestination(lang, slug))
    .filter((destination): destination is DestinationContent => destination !== null);

  const carRows = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      name: true,
      brand: true,
      model: true,
      category: true,
      dailyPrice: true,
    },
    orderBy: { dailyPrice: "asc" },
  });
  const cars: DestinationIndexCar[] = carRows.map((car) => ({
    id: car.id,
    slug: car.slug,
    name: car.name || `${car.brand} ${car.model}`,
    category: car.category,
    dailyPrice: car.dailyPrice.toString(),
  }));

  const agencyId = `${baseUrl}/#agency`;
  const collectionJsonLd = {
    "@type": "CollectionPage",
    name: ui.indexTitle,
    description: ui.indexMetaDescription,
    url: `${baseUrl}/${lang}/destinations`,
    provider: { "@id": agencyId },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: destinations.length,
      itemListElement: destinations.map((destination, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: destination.slug === "aourir" ? ui.aourirName : destination.name,
      })),
    },
  };
  const agencyJsonLd = {
    "@type": "AutoRental",
    "@id": agencyId,
    name: "Nombre Cars",
    url: baseUrl,
    description: ui.indexMetaDescription,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Agadir",
      addressCountry: "MA",
    },
    areaServed: {
      "@type": "City",
      name: "Agadir",
    },
    availableLanguage: ["fr", "en", "ar"],
  };
  const breadcrumbJsonLd = {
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
    ],
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [agencyJsonLd, collectionJsonLd, breadcrumbJsonLd],
  };
  const creditedDestinations = destinations.filter(
    (destination) => destination.photoCredit !== undefined
  );

  return (
    <div className="destinations-page bg-cream text-ink dark:bg-cream-2">
      <DestinationJsonLd data={jsonLd} />

      <section className="container-site py-8 md:py-12" aria-labelledby="destinations-heading">
        <nav
          aria-label={dict.footer.navigation}
          className="flex flex-wrap items-center gap-2 text-xs text-muted"
        >
          <Link href={`/${lang}`} className="transition-colors hover:text-ink">
            {dict.navbar.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-bronze-dark rtl:-scale-x-100" aria-hidden />
          <span className="font-semibold text-bronze-dark">{dict.navbar.destinations}</span>
        </nav>

        <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow">{ui.indexEyebrow}</p>
            <h1
              id="destinations-heading"
              className="mt-2 text-balance font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.025em]"
            >
              {ui.indexTitle}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted md:text-[15px]">
              {ui.indexText}
            </p>
          </div>
          <Link
            href={`/${lang}/cars`}
            className="btn-dark inline-flex min-h-11 w-fit shrink-0 items-center gap-2 px-5"
          >
            {ui.allCars}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
          {destinations.map((destination, index) => (
            <DestinationIndexCard
              key={destination.slug}
              destination={destination}
              displayName={destination.slug === "aourir" ? ui.aourirName : destination.name}
              description={DESTINATION_INDEX_TEXT[lang][destination.slug]}
              image={destination.image ? publicAsset(destination.image) : null}
              cars={recommendedCars(destination, cars)}
              lang={lang}
              ui={ui}
              perDay={dict.cars.perDay}
              emptyCars={dict.cars.empty}
              priority={index === 0}
            />
          ))}
        </div>

        <p className="mt-7 flex items-start gap-2.5 rounded-xl border border-line bg-paper p-4 text-xs leading-6 text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark" aria-hidden />
          {ui.priceNotice}
        </p>

        {creditedDestinations.length > 0 ? (
          <details className="mt-6 rounded-xl border border-line bg-paper p-5">
            <summary className="cursor-pointer list-none text-sm font-bold text-ink marker:hidden">
              {ui.photoCredit}
            </summary>
            <ul className="mt-4 grid gap-2 text-[11px] leading-5 text-muted md:grid-cols-2">
              {creditedDestinations.map((destination) => {
                const credit = destination.photoCredit;
                if (!credit) return null;
                return (
                  <li key={destination.slug}>
                    <span className="font-semibold text-ink">{destination.name}</span>
                    {" — "}
                    {credit.authorUrl ? (
                      <a
                        href={credit.authorUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-bronze/50 underline-offset-2 hover:text-ink"
                      >
                        {credit.author}
                      </a>
                    ) : (
                      credit.author
                    )}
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
                    {` · ${credit.changes}`}
                  </li>
                );
              })}
            </ul>
          </details>
        ) : null}
      </section>
    </div>
  );
}
