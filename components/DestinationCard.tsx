import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { publicAsset } from "@/lib/site-images";
import type { Locale } from "@/i18n";

export type DestinationItem = {
  slug: string;
  name: string;
  tagline: string;
  desc: string;
  road: string;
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
  const image = publicAsset(`/destinations/${item.slug}.jpg`);

  return (
    <Link
      href={`/${lang}/destinations#${item.slug}`}
      className={`group relative isolate block overflow-hidden rounded-xl border border-black/10 bg-forest-deep shadow-[var(--shadow-card)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)] ${
        variant === "compact" ? "h-[150px] sm:h-[170px]" : "aspect-[4/3] lg:aspect-[3/4]"
      }`}
    >
      {image ? (
        <Image
          src={image}
          alt={item.name}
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
        className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/45 to-forest-deep/5"
      />
      <span
        aria-hidden
        className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-t from-forest-deep/70 via-transparent to-transparent"
      />

      <span
        className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 ${
          variant === "compact" ? "p-4" : "p-5"
        }`}
      >
        <span className="min-w-0">
          {variant === "compact" ? null : (
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-bronze-light">
              {item.tagline}
            </span>
          )}
          <span
            className={`block font-display font-bold leading-tight text-white ${
              variant === "compact" ? "text-[18px]" : "mt-1.5 text-[22px]"
            }`}
          >
            {item.name}
          </span>
          {variant === "compact" ? null : (
            <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/70 transition-colors group-hover:text-bronze-light">
              {ctaLabel}
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            </span>
          )}
        </span>
        <span
          className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/35 text-white transition-colors duration-200 group-hover:border-bronze group-hover:bg-bronze group-hover:text-bronze-foreground ${
            variant === "compact" ? "h-8 w-8" : "h-9 w-9"
          }`}
        >
          <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
        </span>
      </span>
    </Link>
  );
}
