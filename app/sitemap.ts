import type { MetadataRoute } from "next";

import { prisma } from "@/lib/prisma";
import { defaultLocale, locales } from "@/i18n/config";

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** Pages every locale has, in the order the navigation shows them. */
const CONTENT_ROUTES = [
  { path: "/about", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/cars", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/booking", changeFrequency: "weekly" as const, priority: 0.8 },
  { path: "/destinations", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/destinations/surf", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/services", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/gallery", changeFrequency: "weekly" as const, priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly" as const, priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
];

const url = (lang: string, path: string) => `${baseUrl}/${lang}${path}`;

// The list follows the fleet, so it is rebuilt when a crawler asks rather than
// frozen at build time.
export const dynamic = "force-dynamic";

/**
 * Spec §14: one entry per page, carrying the other languages as hreflang
 * alternates. `lastModified` is only ever a date the data really has: the
 * fleet from the vehicle record, the rest from the moment the catalogue last
 * changed. `/booking/confirmation` and the panel stay out — they are private.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fleet = await prisma.car.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
    orderBy: { slug: "asc" },
  });
  const fleetChangedAt = fleet.reduce(
    (latest, car) => (car.updatedAt > latest ? car.updatedAt : latest),
    new Date(0)
  );
  const published = fleetChangedAt.getTime() > 0 ? fleetChangedAt : undefined;

  const alternates = (path: string) => ({
    languages: {
      ...Object.fromEntries(locales.map((lang) => [lang, url(lang, path)])),
      "x-default": url(defaultLocale, path),
    },
  });

  const entries: MetadataRoute.Sitemap = [
    {
      url: url(defaultLocale, ""),
      lastModified: published,
      changeFrequency: "daily",
      priority: 1,
      alternates: alternates(""),
    },
    ...CONTENT_ROUTES.map((route) => ({
      url: url(defaultLocale, route.path),
      lastModified: route.path === "/cars" ? published : undefined,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: alternates(route.path),
    })),
    ...fleet.map((car) => ({
      url: url(defaultLocale, `/cars/${car.slug}`),
      lastModified: car.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: alternates(`/cars/${car.slug}`),
    })),
  ];

  return entries;
}
