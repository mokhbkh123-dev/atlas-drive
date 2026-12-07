import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  X,
} from "lucide-react";
import {
  dateParam,
  formatDate,
  placeParam,
  timeParam,
  withTime,
  type SearchContext,
} from "@/lib/utils";
import {
  findCurrentlyUnavailableCarIds,
  findUnavailableCarIds,
} from "@/lib/booking-availability";
import { pageMetadata } from "@/lib/page-metadata";
import { pageMeta } from "@/i18n/sections/meta";
import { cityFacets, cityKey } from "@/lib/locations";
import {
  canonicalEnum,
  cityParam,
  cityName,
  getDict,
  resolveLocale,
  tEnum,
} from "@/i18n";
import FleetListingCard from "@/components/FleetListingCard";
import { PublicPrice } from "@/components/PublicCurrency";
import FleetFilterBar, { type FilterOption } from "@/components/FleetFilterBar";
import FleetSortSelect from "@/components/FleetSortSelect";
import type { CarCardData } from "@/components/CarCard";

const PAGE_SIZE = 8;

const SEAT_RANGES: Record<string, { gte: number; lte?: number }> = {
  "2-4": { gte: 2, lte: 4 },
  "5-7": { gte: 5, lte: 7 },
  "8+": { gte: 8 },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const meta = pageMeta[lang].cars;
  return pageMetadata({ lang, path: "/cars", ...meta });
}

export default async function CarsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  const sp = await searchParams;

  // Repeated params are joined so `?a=1&a=2` behaves like `?a=1,2`.
  const raw: Record<string, string> = {};
  for (const [key, value] of Object.entries(sp)) {
    const single = Array.isArray(value) ? value.join(",") : value;
    if (single) raw[key] = single;
  }
  const list = (key: string) =>
    (raw[key] ?? "")
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

  const categories = list("category").map((value) => canonicalEnum("category", value));
  const transmissions = list("transmission").map((value) =>
    canonicalEnum("transmission", value)
  );
  const fuels = list("fuel").map((value) => canonicalEnum("fuel", value));
  const seats = list("seats").filter((value) => value in SEAT_RANGES);
  const city = cityParam(raw.city);
  const returnCity = cityParam(raw.returnCity);
  const pickupLocation = placeParam(raw.pickupLocation);
  const returnLocation = placeParam(raw.returnLocation);
  const pickupDate = dateParam(raw.pickupDate);
  const returnDate = dateParam(raw.returnDate);
  const pickupTime = timeParam(raw.pickupTime);
  const returnTime = timeParam(raw.returnTime);
  const maxPriceRaw = Number(raw.maxPrice);
  const maxPrice =
    Number.isFinite(maxPriceRaw) && maxPriceRaw > 0 ? maxPriceRaw : undefined;
  const sort =
    raw.sort === "priceAsc" ||
    raw.sort === "priceDesc" ||
    raw.sort === "nameAsc"
      ? raw.sort
      : "newest";

  const buildHref = (updates: Record<string, string | null>) => {
    const merged: Record<string, string> = {};
    for (const [key, value] of Object.entries({ ...raw, ...updates })) {
      if (value) merged[key] = value;
    }
    const query = new URLSearchParams(merged).toString();
    return `/${lang}/cars${query ? `?${query}` : ""}`;
  };

  // Removing one value from a multi-select param; drops the key when empty.
  const withoutValue = (key: string, value: string) => {
    const rest = list(key).filter((v) => v !== value);
    return { [key]: rest.length > 0 ? rest.join(",") : null };
  };

  const fleet = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  // A city only narrows the list when the owner recorded an agency there; the
  // vehicles carry that link through Car.locationId.
  const agencies = await prisma.location.findMany({
    where: { isActive: true },
    select: { id: true, city: true },
  });
  const cityFacet = city
    ? cityFacets(agencies).find((facet) => facet.key === cityKey(city))
    : undefined;

  // Enum columns are free text, so one concept can appear as `Diesel` and
  // `DIESEL`. Options are listed once per canonical value, and a selected
  // value matches every raw spelling that resolves to it.
  type EnumField = "category" | "transmission" | "fuelType";
  const enumGroup: Record<EnumField, "category" | "transmission" | "fuel"> = {
    category: "category",
    transmission: "transmission",
    fuelType: "fuel",
  };

  const uniqueOptions = (field: EnumField): FilterOption[] => {
    const canonical = new Map<string, string>();
    for (const car of fleet) {
      const value = canonicalEnum(enumGroup[field], car[field]);
      if (!canonical.has(value)) canonical.set(value, tEnum(dict, enumGroup[field], value));
    }
    return [...canonical]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, "fr"));
  };

  const rawValuesFor = (field: EnumField, selected: string[]) =>
    selected.length === 0
      ? undefined
      : Array.from(
          new Set(
            fleet
              .map((car) => car[field])
              .filter((raw) => selected.includes(canonicalEnum(enumGroup[field], raw)))
          )
        );

  const categoryOptions = uniqueOptions("category");
  const transmissionOptions = uniqueOptions("transmission");
  const fuelOptions = uniqueOptions("fuelType");
  const seatOptions = Object.keys(SEAT_RANGES).map((value) => ({
    value,
    label:
      value === "2-4"
        ? dict.cars.seatsUpTo4
        : value === "5-7"
          ? dict.cars.seats5to7
          : dict.cars.seats8plus,
  }));

  const matched = await prisma.car.findMany({
    where: {
      status: "PUBLISHED",
      ...(categories.length > 0
        ? { category: { in: rawValuesFor("category", categories) } }
        : {}),
      ...(transmissions.length > 0
        ? { transmission: { in: rawValuesFor("transmission", transmissions) } }
        : {}),
      ...(fuels.length > 0
        ? { fuelType: { in: rawValuesFor("fuelType", fuels) } }
        : {}),
      ...(maxPrice ? { dailyPrice: { lte: maxPrice } } : {}),
      ...(cityFacet ? { locationId: { in: cityFacet.ids } } : {}),
      ...(seats.length > 0
        ? {
            OR: seats.map((value) => ({
              seats: {
                gte: SEAT_RANGES[value].gte,
                ...(SEAT_RANGES[value].lte ? { lte: SEAT_RANGES[value].lte } : {}),
              },
            })),
          }
        : {}),
    },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy:
      sort === "priceAsc"
        ? { dailyPrice: "asc" }
        : sort === "priceDesc"
          ? { dailyPrice: "desc" }
          : sort === "nameAsc"
            ? { name: "asc" }
            : { createdAt: "desc" },
  });

  // Unavailable cars stay visible with a red indicator and a disabled booking
  // action, so visitors can still inspect the fleet and choose another period.
  const pickupAt = withTime(pickupDate, pickupTime);
  const returnAt = withTime(returnDate, returnTime);
  const period =
    pickupAt && returnAt && new Date(returnAt) > new Date(pickupAt)
      ? { pickupAt: new Date(pickupAt), returnAt: new Date(returnAt) }
      : null;
  const unavailable = period
    ? await findUnavailableCarIds(prisma, period)
    : await findCurrentlyUnavailableCarIds(prisma);

  // Everything the visitor typed in the search bar follows them to each card,
  // so the request form opens with the same journey they searched.
  const searchContext: SearchContext = {
    pickupDate,
    pickupTime,
    returnDate,
    returnTime,
    city,
    pickupLocation,
    returnCity,
    returnLocation,
  };
  const filtered = matched;

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(
    Math.max(1, Number.parseInt(raw.page ?? "1", 10) || 1),
    totalPages
  );
  const pageCars = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  const cards: CarCardData[] = pageCars.map((car) => {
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
      available: !unavailable.has(car.id),
    };
  });

  const bannerImage = fleet
    .flatMap((car) => car.images.filter((img) => img.isPrimary).map((img) => img.url))[0];

  // Budget slider bounds come from the catalogue itself, never from constants.
  const priceValues = fleet.map((car) => Number(car.dailyPrice));
  const priceMin = priceValues.length
    ? Math.floor(Math.min(...priceValues) / 50) * 50
    : 0;
  const priceMax = priceValues.length
    ? Math.max(priceMin + 50, Math.ceil(Math.max(...priceValues) / 50) * 50)
    : 1000;

  const chips: { label: React.ReactNode; href: string }[] = [
    ...categories.map((value) => ({
      label: tEnum(dict, "category", value),
      href: buildHref(withoutValue("category", value)),
    })),
    ...transmissions.map((value) => ({
      label: tEnum(dict, "transmission", value),
      href: buildHref(withoutValue("transmission", value)),
    })),
    ...fuels.map((value) => ({
      label: tEnum(dict, "fuel", value),
      href: buildHref(withoutValue("fuel", value)),
    })),
    ...seats.map((value) => ({
      label: seatOptions.find((option) => option.value === value)?.label ?? value,
      href: buildHref(withoutValue("seats", value)),
    })),
    ...(maxPrice
      ? [
          {
            label: (
              <>
                {dict.cars.priceUpTo.split("{price}")[0]}
                <PublicPrice amount={maxPrice} lang={lang} />
                {dict.cars.priceUpTo.split("{price}")[1]}
              </>
            ),
            href: buildHref({ maxPrice: null }),
          },
        ]
      : []),
    ...(cityFacet
      ? [
          {
            label: `${dict.search.pickupLocation}: ${cityFacet.label}`,
            href: buildHref({ city: null, pickupLocation: null }),
          },
        ]
      : []),
    ...(returnCity
      ? [
          {
            label: `${dict.search.dropoffLocation}: ${cityName(dict, returnCity)}`,
            href: buildHref({ returnCity: null, returnLocation: null }),
          },
        ]
      : []),
    ...(pickupDate
      ? [
          {
            label: `${dict.search.pickupDate}: ${formatDate(pickupDate, lang)}${
              pickupTime ? ` · ${pickupTime}` : ""
            }`,
            href: buildHref({ pickupDate: null, pickupTime: null }),
          },
        ]
      : []),
    ...(returnDate
      ? [
          {
            label: `${dict.search.returnDate}: ${formatDate(returnDate, lang)}${
              returnTime ? ` · ${returnTime}` : ""
            }`,
            href: buildHref({ returnDate: null, returnTime: null }),
          },
        ]
      : []),
  ];

  const sortOptions = [
    { value: "newest", label: dict.cars.sortRelevance },
    { value: "priceAsc", label: dict.cars.sortPriceAsc },
    { value: "priceDesc", label: dict.cars.sortPriceDesc },
    { value: "nameAsc", label: dict.common.sortByName },
  ];

  // Two different preserve sets: the filter panel keeps the sort, the sort
  // control keeps the filters, and both drop the page number.
  const keepOut = (keys: string[]): Record<string, string> =>
    Object.fromEntries(Object.entries(raw).filter(([key]) => !keys.includes(key)));
  const filterPreserve = keepOut([
    "category",
    "transmission",
    "fuel",
    "seats",
    "maxPrice",
    "page",
  ]);
  const sortBaseQuery = new URLSearchParams(
    keepOut(["sort", "page"])
  ).toString();

  return (
    <div>
      {/* ------------------------------- Hero ------------------------------ */}
      <section className="public-page-hero relative isolate overflow-hidden bg-[#061B34]">
        {bannerImage ? (
          <img
            src={bannerImage}
            alt=""
            aria-hidden
            loading="eager"
            decoding="async"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[65%_center] rtl:object-[35%_center]"
          />
        ) : (
          <div aria-hidden className="zellige absolute inset-0 -z-10 opacity-60" />
        )}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(6,27,52,0.96)_0%,rgba(6,27,52,0.88)_45%,rgba(6,27,52,0.55)_75%,rgba(6,27,52,0.38)_100%)] rtl:bg-[linear-gradient(270deg,rgba(6,27,52,0.96)_0%,rgba(6,27,52,0.88)_45%,rgba(6,27,52,0.55)_75%,rgba(6,27,52,0.38)_100%)]"
        />

        <div className="public-container mx-auto flex min-h-[200px] w-full flex-col justify-center px-4 py-[18px] sm:px-6 sm:py-7 lg:px-8 lg:py-9">
          <nav aria-label={dict.navbar.cars}>
            <ol className="flex flex-wrap items-center gap-[9px] text-[12px]">
              <li>
                <Link
                  href={`/${lang}`}
                  className="text-[#D2D9E3] transition-colors hover:text-white"
                >
                  {dict.navbar.home}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="h-[13px] w-[13px] text-[#D2D9E3]/70 rtl:-scale-x-100" />
              </li>
              <li aria-current="page" className="font-semibold text-[#FFBF35]">
                {dict.navbar.cars}
              </li>
            </ol>
          </nav>

          <div className="animate-fade-up">
            <p className="mb-[10px] mt-[15px] flex items-center gap-[10px] text-[11px] font-bold uppercase leading-none tracking-[1.5px] text-[#FFBF35]">
              <span aria-hidden className="h-[2px] w-6 shrink-0 bg-current" />
              {dict.cars.eyebrow}
            </p>
            <h1 className="mb-[10px] font-display text-[34px] font-bold leading-[1.12] tracking-tight text-white sm:text-[42px] lg:text-[52px]">
              {dict.cars.fleetTitle}{" "}
              <span className="text-[#FFBF35]">{dict.cars.fleetHighlight}</span>
            </h1>
            <p className="max-w-[95%] text-[13px] leading-[1.45] text-[#E1E7EF] sm:max-w-[560px] sm:text-[14.5px]">
              {dict.cars.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* ----------------------- Filters, results, grid --------------------- */}
      <section className="public-content-section mx-auto w-full px-3 pb-10 sm:px-6 sm:pb-14 lg:px-8">
        <div className="mt-5">
          <FleetFilterBar
            key={[
              categories.join(","),
              transmissions.join(","),
              fuels.join(","),
              seats.join(","),
              maxPrice ?? "",
            ].join("|")}
            lang={lang}
            categories={categoryOptions}
            transmissions={transmissionOptions}
            fuels={fuelOptions}
            seats={seatOptions}
            selected={{
              category: categories,
              transmission: transmissions,
              fuel: fuels,
              seats,
            }}
            maxPrice={maxPrice}
            priceMin={priceMin}
            priceMax={priceMax}
            preserve={filterPreserve}
          />
        </div>

        <div
          className={`mt-[18px] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 ${
            chips.length > 0 ? "mb-2" : "mb-3.5"
          }`}
        >
          <p className="text-[13px] font-bold text-[#061B34] min-[390px]:text-[15px] dark:text-ink">
            {dict.cars.availableCount.replace("{count}", String(total))}
          </p>
          <FleetSortSelect
            lang={lang}
            value={sort}
            options={sortOptions}
            label={dict.cars.sortBy}
            baseQuery={sortBaseQuery}
          />
        </div>

        {chips.length > 0 && (
          <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
              {dict.cars.filterActive}
            </span>
            {chips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#536174] transition-colors hover:border-[#FFBF35] hover:text-[#061B34] dark:border-line dark:bg-paper dark:text-muted"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3" aria-hidden />
              </Link>
            ))}
            <Link
              href={`/${lang}/cars`}
              className="ms-1 text-[11px] font-semibold text-[#8a6522] underline underline-offset-4 hover:text-[#061B34] dark:text-bronze-light"
            >
              {dict.cars.clearFilter}
            </Link>
          </div>
        )}

        {city && !cityFacet && (
          <p className="mb-3.5 text-[11.5px] text-muted">
            {dict.cars.cityNote.replace("{city}", cityName(dict, city))}
          </p>
        )}

        {cards.length === 0 ? (
          <div className="rounded-[14px] border border-[#E6E8ED] bg-white px-6 py-12 text-center dark:border-line dark:bg-paper">
            <p className="text-sm text-muted">{dict.cars.empty}</p>
            <Link href={`/${lang}/cars`} className="btn-outline-dark mt-5">
              {dict.cars.clearFilter}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-2.5 gap-y-3 md:grid-cols-3 xl:grid-cols-4">
            {cards.map((car, index) => (
              <FleetListingCard
                key={car.id}
                car={car}
                lang={lang}
                eager={index < 4}
                searchContext={searchContext}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-line pt-5 sm:flex-row">
            <p className="text-xs text-muted">
              {dict.cars.showing
                .replace("{from}", String(from))
                .replace("{to}", String(to))
                .replace("{total}", String(total))}
            </p>

            <nav className="flex items-center gap-1.5">
              {page > 1 ? (
                <Link
                  href={buildHref({ page: page === 2 ? null : String(page - 1) })}
                  className="chip !h-9 !w-9 justify-center transition-colors hover:!border-bronze"
                  aria-label={dict.cars.previous}
                >
                  <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
              ) : (
                <span aria-hidden className="chip !h-9 !w-9 justify-center opacity-40">
                  <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" />
                </span>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) =>
                n === page ? (
                  <span
                    key={n}
                    aria-current="page"
                    className="chip !h-9 !w-9 justify-center !border-forest !bg-forest !text-white"
                  >
                    {n}
                  </span>
                ) : (
                  <Link
                    key={n}
                    href={buildHref({ page: n === 1 ? null : String(n) })}
                    className="chip !h-9 !w-9 justify-center transition-colors hover:!border-bronze"
                  >
                    {n}
                  </Link>
                )
              )}

              {page < totalPages ? (
                <Link
                  href={buildHref({ page: String(page + 1) })}
                  className="chip !h-9 !w-9 justify-center transition-colors hover:!border-bronze"
                  aria-label={dict.cars.next}
                >
                  <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                </Link>
              ) : (
                <span aria-hidden className="chip !h-9 !w-9 justify-center opacity-40">
                  <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                </span>
              )}
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
