"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Coins } from "lucide-react";

import { usePublicCurrency } from "@/components/PublicCurrency";
import type { Locale } from "@/i18n/config";
import { currencyOptions, type Currency } from "@/lib/currency";
import { formatCurrency } from "@/lib/utils";

export function AdminPrice({
  amount,
  lang,
  className,
}: {
  amount: number | string | bigint;
  lang: Locale;
  className?: string;
}) {
  const { currency } = usePublicCurrency();
  return <span className={className}>{formatCurrency(amount, lang, currency)}</span>;
}

export function AdminCurrencySwitcher({ label }: { label: string }) {
  const { currency, setCurrency } = usePublicCurrency();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = currencyOptions.find((option) => option.value === currency) ?? currencyOptions[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(next: Currency) {
    setCurrency(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-admin-line bg-admin-surface px-2 text-admin-muted transition-colors hover:border-admin-border-strong hover:text-admin-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark/40"
      >
        <Coins className="h-3.5 w-3.5" aria-hidden />
        <span dir="ltr" className="text-[11px] font-semibold">
          {active.shortLabel}
        </span>
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute end-0 top-full z-[60] mt-2 w-72 overflow-hidden rounded-xl border border-admin-border-strong bg-admin-surface-elevated p-1 shadow-[var(--admin-shadow-card)]"
        >
          {currencyOptions.map((option) => {
            const selected = option.value === currency;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => choose(option.value)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-[12px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark/40 ${
                  selected
                    ? "bg-admin-surface-2 text-admin-ink"
                    : "text-admin-muted hover:bg-admin-bg hover:text-admin-ink"
                }`}
              >
                <span dir="ltr" className="flex-1 font-medium">
                  {option.label}
                </span>
                {selected && <Check className="h-3.5 w-3.5 shrink-0 text-admin-gold-ink" aria-hidden />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
