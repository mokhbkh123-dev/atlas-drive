"use client";

import { useEffect } from "react";

import type { Locale } from "@/i18n/config";
import { rememberLocale } from "@/lib/locale-preference";

/** Keeps localStorage in step with the locale of the page being viewed. */
export default function LocaleMemory({ locale }: { locale: Locale }) {
  useEffect(() => {
    rememberLocale(locale);
  }, [locale]);

  return null;
}
