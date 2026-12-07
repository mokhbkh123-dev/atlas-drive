"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { getDict, type Locale } from "@/i18n";

/** Same key the no-flash script in app/[lang]/layout.tsx reads at first paint. */
const STORAGE_KEY = "atlas-theme";

const subscribe = (onChange: () => void) => {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
};
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

export default function AdminThemeToggle({ lang }: { lang: Locale }) {
  const dict = getDict(lang).adminLayout.theme;
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function setTheme(dark: boolean) {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage disabled — the switch still works for this page.
    }
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <div
      role="group"
      aria-label={dict.label}
      className="inline-flex h-9 shrink-0 items-center rounded-full border border-admin-border-strong bg-admin-bg p-0.5"
    >
      <button
        type="button"
        onClick={() => setTheme(false)}
        aria-pressed={!isDark}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
          !isDark
            ? "bg-gradient-to-r from-admin-gold-light to-admin-gold text-admin-on-gold shadow-sm"
            : "text-admin-muted hover:text-admin-ink"
        }`}
      >
        <Sun className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">{dict.day}</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme(true)}
        aria-pressed={isDark}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
          isDark
            ? "bg-admin-surface-2 text-admin-ink shadow-sm ring-1 ring-admin-line"
            : "text-admin-muted hover:text-admin-ink"
        }`}
      >
        <Moon className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">{dict.night}</span>
      </button>
    </div>
  );
}
