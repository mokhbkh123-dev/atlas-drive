import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";

import { publicAsset } from "@/lib/site-images";
import type { Locale } from "@/i18n";

export type DestinationItem = {
  slug: string;
  name: string;
  tagline: string;
  desc: string;
  road: string;
  image?: string | null;
  imageAlt?: string;
};

/**
 * Destination tile. When `/public/destinations/<slug>.jpg` has not been added
 * yet, the tile falls back to a Moroccan-tinted panel instead of a broken image.
 */
export default function DestinationCard({
  item,
  lang,
  ctaLabel,
  variant = "grid",
}: {
  item: DestinationItem;
  lang: Locale;
  ctaLabel: string;
  variant?: "grid" | "compact";
}) {
  const image = publicAsset(item.image ?? `/destinations/${item.slug}.jpg`);
  const compact = variant === "compact";

  return (
    <Link
      href={`/${lang}/destinations/${item.slug}`}
      className={`group relative isolate block overflow-hidden border border-black/10 bg-forest-deep ${
        compact
          ? "h-[150px] rounded-xl shadow-[var(--shadow-card)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] sm:h-[170px]"
          : "aspect-[1.9/1] rounded-[13px] transition-transform duration-200 active:scale-[0.98] md:aspect-[4/3] md:rounded-xl md:shadow-[var(--shadow-card)] md:transition-[box-shadow,transform] md:hover:-translate-y-0.5 md:hover:shadow-[var(--shadow-lift)] md:active:scale-100 lg:aspect-[3/4]"
      }`}
    >
      {image ? (
        <Image
          src={image}
          alt={item.imageAlt ?? item.name}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
      ) : (
        <span
          aria-hidden
          className="zellige absolute inset-0 bg-gradient-to-br from-forest-soft via-forest to-forest-deep"
        />
      )}

      <span
        aria-hidden
        className={`absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/45 to-forest-deep/5 ${
          compact ? "" : "hidden md:block"
        }`}
      />
      <span
        aria-hidden
        className={`absolute inset-0 bg-gradient-to-t from-forest-deep/70 via-transparent to-transparent transition-opacity duration-300 group-hover:opacity-100 ${
          compact ? "opacity-0" : "hidden opacity-0 md:block"
        }`}
      />

      {compact ? (
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
          <span className="block font-display text-[18px] font-bold leading-tight text-white">
            {item.name}
          </span>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/60 text-accent transition-colors duration-200 group-hover:border-bronze group-hover:bg-bronze group-hover:text-bronze-foreground">
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          </span>
        </span>
      ) : (
        <>
          {/* Mobile tile: photo + city + gold pin + round arrow only. */}
          <span
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(3,22,44,0.98)_0%,rgba(3,22,44,0.55)_28%,transparent_65%)] md:hidden"
          />
          <span className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1.5 md:hidden">
            <span className="flex min-w-0 items-center gap-1 min-[375px]:gap-[5px]">
              <MapPin
                className="h-[15px] w-[15px] shrink-0 text-[#FFBF35] min-[375px]:h-[17px] min-[375px]:w-[17px]"
                aria-hidden
              />
              <span className="line-clamp-2 min-w-0 text-[12px] font-bold leading-[1.2] text-white min-[375px]:text-[13.5px] min-[390px]:text-[14px]">
                {item.name}
              </span>
            </span>
            <span
              aria-hidden
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#FFBF35] bg-[#03162C]/25 text-[#FFBF35] min-[375px]:h-7 min-[375px]:w-7"
            >
              <ArrowRight
                className="h-3.5 w-3.5 rtl:-scale-x-100 min-[375px]:h-[15px] min-[375px]:w-[15px]"
              />
            </span>
          </span>

          {/* Desktop tile: unchanged premium layout. */}
          <span className="absolute inset-x-0 bottom-0 hidden items-end justify-between gap-3 p-5 md:flex">
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-bronze-light">
                {item.tagline}
              </span>
              <span className="mt-1.5 block font-display text-[22px] font-bold leading-tight text-white">
                {item.name}
              </span>
              <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/70 transition-colors group-hover:text-bronze-light">
                {ctaLabel}
                <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
              </span>
            </span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/60 text-accent transition-colors duration-200 group-hover:border-bronze group-hover:bg-bronze group-hover:text-bronze-foreground">
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
            </span>
          </span>
        </>
      )}
    </Link>
  );
}
