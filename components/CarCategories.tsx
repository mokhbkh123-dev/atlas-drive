import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getDict, canonicalEnum, type Locale } from "@/i18n";

type CategoryKey =
  | "sport"
  | "sedan"
  | "suv"
  | "supercar"
  | "automatic"
  | "utility"
  | "budget";

type CarRow = Awaited<ReturnType<typeof loadCars>>[number];

function loadCars() {
  return prisma.car.findMany({
    where: { status: "PUBLISHED" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
    },
    orderBy: { dailyPrice: "desc" },
  });
}

function primaryImageUrl(car: CarRow): string | null {
  const image = car.images.find((img) => img.isPrimary) ?? car.images[0];
  return image?.url ?? null;
}

/**
 * Premium car-category showcase for the home page (light band, navy type,
 * gold accents). Cards are built from the real published fleet and link to
 * the filtered listing (`/cars?category=…`, `?transmission=…`, `?maxPrice=…`).
 */
export default async function CarCategories({ lang }: { lang: Locale }) {
  const dict = getDict(lang);
  const t = dict.home;

  const cars = await loadCars();
  if (cars.length === 0) return null;

  // "Budget" is relative to this fleet: the cheaper half of the published cars.
  // The card is skipped when that cut would just repeat the whole fleet.
  const sortedPrices = cars
    .map((car) => Number(car.dailyPrice))
    .sort((a, b) => a - b);
  const budgetCeiling =
    sortedPrices[Math.max(0, Math.floor(sortedPrices.length / 2) - 1)] ?? 0;

  const definitions: {
    key: CategoryKey;
    href: string;
    match: (car: CarRow) => boolean;
  }[] = [
    {
      key: "sedan",
      href: `/${lang}/cars?category=Berline`,
      match: (car) => canonicalEnum("category", car.category) === "Berline",
    },
    {
      key: "suv",
      href: `/${lang}/cars?category=SUV`,
      match: (car) => canonicalEnum("category", car.category) === "SUV",
    },
    {
      key: "sport",
      href: `/${lang}/cars?category=Sport`,
      match: (car) => canonicalEnum("category", car.category) === "Sport",
    },
    {
      key: "supercar",
      href: `/${lang}/cars?category=Supercar`,
      match: (car) => canonicalEnum("category", car.category) === "Supercar",
    },
    {
      key: "utility",
      href: `/${lang}/cars?category=Utility`,
      match: (car) => canonicalEnum("category", car.category) === "Utility",
    },
    {
      key: "automatic",
      href: `/${lang}/cars?transmission=Automatique`,
      match: (car) => canonicalEnum("transmission", car.transmission) === "Automatique",
    },
    {
      key: "budget",
      href: `/${lang}/cars?maxPrice=${budgetCeiling}`,
      match: (car) => Number(car.dailyPrice) <= budgetCeiling,
    },
  ];

  // Pick a representative image per card, avoiding duplicates across cards.
  const usedImages = new Set<string>();
  const cards: {
    key: CategoryKey;
    href: string;
    image: string | null;
    name: string;
    description: string;
  }[] = [];

  for (const definition of definitions) {
    const matching = cars.filter(definition.match);
    if (matching.length === 0) continue;
    // A "budget" card listing every car says nothing; skip it.
    if (definition.key === "budget" && matching.length === cars.length) continue;

    const pick =
      matching.find((car) => {
        const url = primaryImageUrl(car);
        return url !== null && !usedImages.has(url);
      }) ?? matching[0];

    const image = primaryImageUrl(pick);
    if (image) usedImages.add(image);

    cards.push({
      key: definition.key,
      href: definition.href,
      image,
      name: t.categories[definition.key].name,
      description: t.categories[definition.key].desc,
    });
  }

  if (cards.length === 0) return null;

  return (
    <div className="container-site" aria-labelledby="categories-title">
      <div className="public-section-heading mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow eyebrow-light">{t.categoriesEyebrow}</p>
          <h2
            id="categories-title"
            className="heading-display mt-2 text-[26px] text-white sm:text-[30px] lg:text-[32px]"
          >
            {t.categoriesTitle}
          </h2>
          <p className="mt-2 text-[13px] leading-6 text-white/65">{t.categoriesSubtitle}</p>
        </div>

        <Link
          href={`/${lang}/cars`}
          className="inline-flex min-h-8 shrink-0 items-center gap-1.5 self-start whitespace-nowrap text-[11.5px] font-semibold text-bronze-light transition-colors hover:text-white md:self-auto"
        >
          {t.fleetSeeAll}
          <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
        </Link>
      </div>

      <div className="public-card-grid grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-3.5">
        {cards.map((card, index) => (
          <Link
            key={card.key}
            href={card.href}
            className="group relative isolate flex h-[150px] flex-col justify-end overflow-hidden rounded-xl border border-forest-deep/40 bg-forest-deep p-3 shadow-[var(--shadow-card)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:h-[180px] sm:p-4"
          >
            {card.image ? (
              <img
                src={card.image}
                alt=""
                loading={index < 2 ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <span
                aria-hidden
                className="zellige absolute inset-0 -z-10 bg-gradient-to-br from-forest-soft via-forest to-forest-deep"
              />
            )}
            <span
              aria-hidden
              className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/55 to-transparent"
            />

            <span className="flex items-end justify-between gap-3">
              <span className="min-w-0">
                <h3 className="line-clamp-2 font-display text-[16px] font-bold leading-tight text-white sm:line-clamp-1 sm:text-[17px]">
                  {card.name}
                </h3>
                <span className="mt-1 hidden sm:block">
                  <span className="line-clamp-2 text-[12px] leading-5 text-white/70">
                    {card.description}
                  </span>
                </span>
              </span>
              <span className="absolute end-3 top-3 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-bronze/60 bg-forest-deep/35 text-bronze-light transition-colors duration-200 group-hover:border-bronze group-hover:bg-bronze group-hover:text-bronze-foreground sm:static sm:h-8 sm:w-8 sm:bg-transparent">
                <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100 sm:h-4 sm:w-4" aria-hidden />
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
