"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { getDict, type Locale } from "@/i18n";

/** Same key the no-flash script in app/[lang]/layout.tsx reads at first paint. */
const STORAGE_KEY = "atlas-theme";

// All toggle instances (header + drawer) stay in sync and mirror the class the
// pre-paint script applied, without a setState-in-effect round trip.
const subscribe = (onChange: () => void) => {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
};
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

export default function ThemeToggle({
  lang,
  compact = false,
  large = false,
}: {
  lang: Locale;
  /** Icon-only 32px control for the compact mobile header. */
  compact?: boolean;
  /** Grows the circle to 49px on the desktop header from 1280px up. */
  large?: boolean;
}) {
  const dict = getDict(lang);
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage disabled (private mode): the switch still works for this page.
    }
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? dict.common.themeToLight : dict.common.themeToDark}
      aria-pressed={isDark}
      title={isDark ? dict.common.themeToLight : dict.common.themeToDark}
      className={`inline-flex shrink-0 items-center justify-center border border-white/20 text-white/80 transition-colors hover:border-bronze-light hover:bg-white/[0.06] hover:text-bronze-light focus:outline-none focus-visible:border-bronze-light ${
        compact
          ? "h-8 w-8 rounded-lg"
          : large
            ? "h-10 w-10 rounded-full xl:h-[42px] xl:w-[42px]"
            : "h-10 w-10 rounded-full"
      }`}
    >
      <Sun className={`dark:hidden ${compact ? "h-4 w-4" : "h-5 w-5"}`} aria-hidden />
      <Moon className={`hidden dark:block ${compact ? "h-4 w-4" : "h-5 w-5"}`} aria-hidden />
    </button>
  );
}
