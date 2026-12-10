import type { Metadata } from "next";

import { defaultLocale, locales, type Locale } from "@/i18n/config";

type PageMetadataInput = {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
};

export function pageMetadata({
  lang,
  path,
  title,
  description,
  image,
  imageAlt,
  type = "website",
}: PageMetadataInput): Metadata {
  const canonical = `/${lang}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(locales.map((locale) => [locale, `/${locale}${path}`])),
        "x-default": `/${defaultLocale}${path}`,
      },
    },
    openGraph: {
      type,
      locale: lang === "ar" ? "ar_MA" : lang === "en" ? "en_US" : "fr_FR",
      siteName: "Number Cars",
      title,
      description,
      url: canonical,
      images: image ? [{ url: image, alt: imageAlt ?? title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}
