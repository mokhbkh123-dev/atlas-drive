"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Car,
  CalendarDays,
  FileText,
  Loader2,
  Mail,
  ReceiptText,
  Search,
  User,
  X,
} from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { cn } from "@/components/admin/ui/utils";

type ResultGroup = {
  group: string;
  items: { id: string; title: string; subtitle?: string | null; href: string }[];
};

const GROUP_ICONS: Record<string, React.ElementType> = {
  fleet: Car,
  reservations: CalendarDays,
  customers: User,
  invoices: ReceiptText,
  payments: ReceiptText,
  contracts: FileText,
  messages: Mail,
};

/** Global search across vehicles, reservations, customers, invoices (spec §19). */
export default function GlobalSearch({ lang }: { lang: Locale }) {
  const dict = getDict(lang);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [groups, setGroups] = useState<ResultGroup[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback(
    async (q: string) => {
      if (q.trim().length < 2) {
        setGroups([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `/api/admin/search?q=${encodeURIComponent(q.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          setGroups(data.groups);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const openSearch = useCallback(() => {
    if (!open) setLoading(query.trim().length >= 2);
    setOpen(true);
  }, [open, query]);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!open) return;
    timer.current = setTimeout(() => runSearch(query), 280);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query, open, runSearch]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        openSearch();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openSearch]);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <div ref={wrapRef} className="relative w-full">
      <Search
        className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted-2"
        aria-hidden
      />
      <input
        ref={inputRef}
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls="global-search-results"
        aria-label={dict.adminLayout.search.label}
        value={query}
        onFocus={openSearch}
        onChange={(e) => {
          const nextQuery = e.target.value;
          setQuery(nextQuery);
          setOpen(true);
          setLoading(nextQuery.trim().length >= 2);
        }}
        placeholder={dict.adminLayout.search.placeholder}
        className="h-10 w-full rounded-full border border-admin-border-strong bg-admin-bg ps-11 pe-20 text-[13px] text-admin-ink placeholder:text-admin-muted-2 focus:border-admin-gold-dark focus:bg-admin-surface focus:outline-none focus:ring-2 focus:ring-admin-gold-dark [&::-webkit-search-cancel-button]:hidden"
      />
      {query ? (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => {
            setQuery("");
            setLoading(false);
          }}
          className="absolute end-16 top-1/2 -translate-y-1/2 text-admin-muted hover:text-admin-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded-md border border-admin-line bg-admin-surface px-1.5 py-0.5 text-[10px] font-medium text-admin-muted-2 sm:inline-flex">
          Ctrl + K
        </kbd>
      )}

      {open && query.trim().length >= 2 ? (
        <div
          id="global-search-results"
          role="listbox"
          className="absolute top-[calc(100%+0.5rem)] z-50 max-h-96 w-full min-w-80 overflow-y-auto rounded-xl border border-admin-border-strong bg-admin-surface py-1 shadow-[var(--admin-shadow-card)]"
        >
          {loading ? (
            <p className="flex items-center justify-center gap-2 px-4 py-5 text-sm text-admin-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              {dict.adminLayout.search.loading}
            </p>
          ) : total === 0 ? (
            <p className="px-4 py-5 text-center text-sm text-admin-muted">
              {dict.adminLayout.search.noResults}
            </p>
          ) : (
            groups.map((g) => {
              const Icon = GROUP_ICONS[g.group] ?? Search;
              const label =
                dict.adminLayout.search.groups[
                  g.group as keyof typeof dict.adminLayout.search.groups
                ] ?? g.group;
              return (
                <div key={g.group}>
                  <p className="px-3.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-admin-muted">
                    {label}
                  </p>
                  {g.items.map((item) => (
                    <button
                      key={`${g.group}-${item.id}`}
                      type="button"
                      role="option"
                      onClick={() => go(item.href)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2 text-start transition-colors hover:bg-admin-bg"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-admin-muted" aria-hidden />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-admin-ink">
                          {item.title}
                        </span>
                        {item.subtitle ? (
                          <span className="block truncate text-xs text-admin-muted">
                            {item.subtitle}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
