import type { MetadataRoute } from "next";

import { locales } from "@/i18n/config";

/**
 * Spec §14: private and administration pages must not be indexed. The panel
 * lives under the language segment (`/fr/admin/…`), so the locale is part of
 * every prefix — a bare `/admin/` would match nothing.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        ...locales.map((lang) => `/${lang}/admin`),
        "/admin",
        "/api/",
        ...locales.map((lang) => `/${lang}/booking/confirmation`),
        ...locales.map((lang) => `/${lang}/sign`),
        "/sign",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
