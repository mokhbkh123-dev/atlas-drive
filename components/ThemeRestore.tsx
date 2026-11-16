"use client";

import { useLayoutEffect } from "react";

/** Same key the no-flash script in app/[lang]/layout.tsx reads. */
const STORAGE_KEY = "atlas-theme";

/**
 * A locale change re-renders the root layout, and React rebuilds <html> from
 * its JSX props — which drops the `dark` class the inline script applied while
 * the HTML was parsed. Re-assert the saved choice before the browser paints.
 */
export default function ThemeRestore() {
  useLayoutEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const dark =
        stored === "dark" ||
        (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
    } catch {
      // Storage blocked (private mode): keep whatever the server rendered.
    }
  }, []);

  return null;
}
