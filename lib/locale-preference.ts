import type { Locale } from "@/i18n/config";

export const LOCALE_STORAGE_KEY = "gestcar-locale";

/**
 * Save the visitor's language choice. The cookie is what the proxy reads when a
 * visitor lands on `/`; localStorage keeps the choice available to the browser
 * even if cookies are cleared.
 */
export function persistLocalePreference(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private mode / blocked storage: the cookie below still carries the choice.
  }
  document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000;SameSite=Lax`;
}

/** Mirror the locale of the page being viewed into localStorage. */
export function rememberLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable; the URL prefix remains the source of truth.
  }
}
