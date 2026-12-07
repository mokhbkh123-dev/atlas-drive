"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { currencyOptions, DEFAULT_CURRENCY, isCurrency, type Currency } from "@/lib/currency";
import { formatCurrency } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

const STORAGE_KEY = "gestcar-currency";

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const listeners = new Set<() => void>();
let currentCurrency: Currency = DEFAULT_CURRENCY;
let initialized = false;

function getCurrencySnapshot(): Currency {
  if (!initialized) {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      currentCurrency = isCurrency(stored) ? stored : DEFAULT_CURRENCY;
    } catch {
      currentCurrency = DEFAULT_CURRENCY;
    }
    initialized = true;
  }
  return currentCurrency;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    currentCurrency = isCurrency(event.newValue) ? event.newValue : DEFAULT_CURRENCY;
    initialized = true;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function PublicCurrencyProvider({ children }: { children: ReactNode }) {
  const currency = useSyncExternalStore(subscribe, getCurrencySnapshot, (): Currency => DEFAULT_CURRENCY);

  const setCurrency = useCallback((next: Currency) => {
    currentCurrency = next;
    initialized = true;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The selection still works for this session when storage is blocked.
    }
    listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo(() => ({ currency, setCurrency }), [currency, setCurrency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function usePublicCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("usePublicCurrency must be used within PublicCurrencyProvider");
  return context;
}

export function PublicPrice({
  amount,
  lang,
}: {
  amount: number | string | bigint;
  lang: Locale;
}) {
  const { currency } = usePublicCurrency();
  return <>{formatCurrency(amount, lang, currency)}</>;
}

export function PublicCurrencySwitcher({ label }: { label: string }) {
  const { currency, setCurrency } = usePublicCurrency();

  return (
    <label className="relative inline-flex shrink-0">
      <span className="sr-only">{label}</span>
      <select
        dir="ltr"
        value={currency}
        onChange={(event) => setCurrency(event.target.value as Currency)}
        aria-label={label}
        className="h-10 w-[76px] appearance-none rounded-full border border-white/20 bg-white/[0.06] pe-7 ps-3 text-[11px] font-semibold text-white outline-none transition-colors hover:border-bronze-light focus-visible:border-bronze-light focus-visible:ring-2 focus-visible:ring-bronze-light/30 [&>option]:bg-[#061B35] [&>option]:text-white"
      >
        {currencyOptions.map((option) => (
          <option key={option.value} value={option.value} title={option.label}>
            {option.shortLabel}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/60"
      />
    </label>
  );
}
