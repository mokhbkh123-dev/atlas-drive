"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  Car,
  ChevronDown,
  Copy,
  Download,
  Eye,
  Pencil,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";

import {
  Badge,
  Button,
  DataTable,
  Select,
  type Column,
} from "@/components/admin/ui";
import { useToast } from "@/components/admin/ui/toast";
import { getDict, canonicalEnum, tEnum, type Locale } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { AdminPrice } from "@/components/admin/Currency";

import { downloadCsv } from "./csv";
import {
  availabilityLabel,
  availabilityTone,
  carStatusTone,
  fleetError,
} from "./helpers";
import type { FleetLocationOption, FleetRow } from "./types";

const ACTION_BTN =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink disabled:opacity-40";

type EnumGroup = "transmission" | "fuel" | "carStatus";

const enumValueOf = (row: FleetRow, group: EnumGroup): string =>
  group === "transmission"
    ? row.transmission
    : group === "fuel"
      ? row.fuelType
      : row.status;

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="h-9 min-w-36 appearance-none pe-8 text-sm"
      >
        {children}
      </Select>
      <ChevronDown
        className="pointer-events-none absolute end-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-admin-muted"
        aria-hidden
      />
    </div>
  );
}

export default function FleetTable({
  lang,
  rows,
  locations,
}: {
  lang: Locale;
  rows: FleetRow[];
  locations: FleetLocationOption[];
}) {
  const dict = getDict(lang);
  const t = dict.fleet.list;
  const router = useRouter();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [transmission, setTransmission] = useState("");
  const [fuel, setFuel] = useState("");
  const [location, setLocation] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const hasFilters =
    query.trim() !== "" ||
    status !== "" ||
    transmission !== "" ||
    fuel !== "" ||
    location !== "";

  function resetFilters() {
    setQuery("");
    setStatus("");
    setTransmission("");
    setFuel("");
    setLocation("");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (status && canonicalEnum("carStatus", enumValueOf(row, "carStatus")) !== status) return false;
      if (transmission && canonicalEnum("transmission", enumValueOf(row, "transmission")) !== transmission) return false;
      if (fuel && canonicalEnum("fuel", enumValueOf(row, "fuel")) !== fuel) return false;
      if (location && row.locationId !== location) return false;
      if (q) {
        const haystack =
          `${row.name} ${row.brand} ${row.model} ${row.plateNumber ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, status, transmission, fuel, location]);

  // These columns are free text, so `Diesel` and `DIESEL` are one value and an
  // option is only offered when the fleet really holds it.
  const optionsFor = (group: EnumGroup) =>
    [...new Set(rows.map((row) => canonicalEnum(group, enumValueOf(row, group))))]
      .filter((value) => value !== "")
      .sort((a, b) => a.localeCompare(b, lang));

  function exportCsv() {
    const headers = Object.values(t.csv.headers);
    const data = filtered.map((row) => [
      row.name,
      row.brand,
      row.model,
      row.plateNumber ?? "",
      row.year ?? "",
      tEnum(dict, "category", row.category),
      tEnum(dict, "transmission", row.transmission),
      tEnum(dict, "fuel", row.fuelType),
      row.seats,
      row.doors,
      row.dailyPrice,
      tEnum(dict, "carStatus", row.status),
      availabilityLabel(dict, row.availability),
      row.locationName ?? "",
      formatDate(row.createdAt, lang),
    ]);
    downloadCsv(
      `${t.csv.filename}-${new Date().toISOString().slice(0, 10)}`,
      headers,
      data
    );
  }

  /** One-click lifecycle change: the API only needs the new status. */
  async function changeStatus(row: FleetRow, next: string, message: string) {
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/cars/${row.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(fleetError(dict, data.code, data.error), "error");
        return;
      }
      toast(message, "success");
      router.refresh();
    } catch {
      toast(dict.fleet.errors.GENERIC, "error");
    } finally {
      setBusyId(null);
    }
  }

  async function duplicateRow(row: FleetRow) {
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/cars/${row.id}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameSuffix: t.duplicateSuffix }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast(fleetError(dict, data.code, data.error), "error");
        return;
      }
      toast(t.duplicated, "success");
      router.push(`/${lang}/admin/cars/${data.car.id}#edit`);
      router.refresh();
    } catch {
      toast(dict.fleet.errors.GENERIC, "error");
    } finally {
      setBusyId(null);
    }
  }

  const columns: Column<FleetRow>[] = [
    {
      key: "name",
      header: t.columns.vehicle,
      sortValue: (row) => row.name,
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-admin-line bg-admin-bg">
            {row.imageUrl ? (
              // External URLs are user-provided; the public site also uses <img>.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.imageUrl}
                alt={row.imageAlt ?? row.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-admin-muted">
                <Car className="h-5 w-5" aria-hidden />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <Link
              href={`/${lang}/admin/cars/${row.id}`}
              className="block max-w-72 truncate font-medium text-admin-ink transition-colors hover:text-admin-gold-ink"
            >
              {row.name}
            </Link>
            <p className="mt-0.5 text-xs text-admin-muted">
              {row.plateNumber ?? dict.fleet.detail.noPlate}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "year",
      header: t.columns.year,
      sortValue: (row) => row.year,
      cell: (row) => (
        <span className="tabular-nums">
          {row.year ?? dict.fleet.detail.specs.notProvided}
        </span>
      ),
      className: "w-16",
    },
    {
      key: "transmission",
      header: t.columns.transmissionFuel,
      cell: (row) => (
        <div className="text-sm">
          <p className="text-admin-ink">
            {tEnum(dict, "transmission", row.transmission)}
          </p>
          <p className="text-xs text-admin-muted">
            {tEnum(dict, "fuel", row.fuelType)}
          </p>
        </div>
      ),
      secondary: true,
    },
    {
      key: "seats",
      header: t.columns.seats,
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Users className="h-3.5 w-3.5 text-admin-muted" aria-hidden />
          {row.seats}
        </span>
      ),
      secondary: true,
    },
    {
      key: "dailyPrice",
      header: t.columns.dailyPrice,
      sortValue: (row) => row.dailyPrice,
      cell: (row) => (
        <span className="font-semibold tabular-nums">
          <AdminPrice amount={row.dailyPrice} lang={lang} />
        </span>
      ),
    },
    {
      key: "availability",
      header: t.columns.availability,
      cell: (row) => (
        <div>
          <Badge tone={availabilityTone(row.availability)}>
            {availabilityLabel(dict, row.availability)}
          </Badge>
          {row.bookingsCount + row.maintenancesCount > 0 ? (
            <p className="mt-1 text-[11px] text-admin-muted">
              {t.counts
                .replace("{bookings}", String(row.bookingsCount))
                .replace("{maintenance}", String(row.maintenancesCount))}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "status",
      header: t.columns.status,
      cell: (row) => (
        <Badge tone={carStatusTone(row.status)}>
          {tEnum(dict, "carStatus", row.status)}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      header: t.columns.added,
      sortValue: (row) => row.createdAt,
      cell: (row) => (
        <span className="whitespace-nowrap text-xs text-admin-muted">
          {formatDate(row.createdAt, lang)}
        </span>
      ),
      className: "hidden whitespace-nowrap min-[1440px]:table-cell",
    },
    {
      key: "actions",
      header: t.columns.actions,
      cell: (row) => {
        const busy = busyId === row.id;
        const action = (label: string) => `${label} — ${row.name}`;
        return (
          <div className="flex items-center">
            <Link
              href={`/${lang}/admin/cars/${row.id}`}
              aria-label={action(t.view)}
              title={t.view}
              className={ACTION_BTN}
            >
              <Eye className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href={`/${lang}/admin/cars/${row.id}#edit`}
              aria-label={action(t.edit)}
              title={t.edit}
              className={ACTION_BTN}
            >
              <Pencil className="h-4 w-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => duplicateRow(row)}
              disabled={busy}
              aria-label={action(t.duplicate)}
              title={t.duplicate}
              className={ACTION_BTN}
            >
              <Copy className="h-4 w-4" aria-hidden />
            </button>
            {row.status === "ARCHIVED" ? (
              <button
                type="button"
                onClick={() => changeStatus(row, "DRAFT", dict.fleet.toasts.unarchived)}
                disabled={busy}
                aria-label={action(t.unarchive)}
                title={t.unarchive}
                className={ACTION_BTN}
              >
                <ArchiveRestore className="h-4 w-4" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => changeStatus(row, "ARCHIVED", dict.fleet.toasts.archived)}
                disabled={busy}
                aria-label={action(t.archive)}
                title={t.archive}
                className={ACTION_BTN}
              >
                <Archive className="h-4 w-4" aria-hidden />
              </button>
            )}
            {row.status !== "PUBLISHED" ? (
              <button
                type="button"
                onClick={() => changeStatus(row, "PUBLISHED", dict.fleet.toasts.published)}
                disabled={busy}
                aria-label={action(t.publish)}
                title={t.publish}
                className={ACTION_BTN}
              >
                <Send className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>
        );
      },
      className: "whitespace-nowrap",
    },
  ];

  const toolbar = (
    <div className="flex w-full flex-wrap items-center gap-2">
      <div className="relative min-w-52 flex-1">
        <Search
          className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="h-9 w-full rounded-lg border border-admin-border-strong bg-admin-surface ps-9 pe-3 text-sm text-admin-ink placeholder:text-admin-muted-2 focus:border-admin-gold-dark focus:outline-none focus:ring-2 focus:ring-admin-gold-dark"
        />
      </div>

      <FilterSelect
        label={t.filters.status}
        value={status}
        onChange={setStatus}
      >
        <option value="">{t.filters.allStatuses}</option>
        {optionsFor("carStatus").map((value) => (
          <option key={value} value={value}>
            {tEnum(dict, "carStatus", value)}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label={t.filters.transmission}
        value={transmission}
        onChange={setTransmission}
      >
        <option value="">{t.filters.allTransmissions}</option>
        {optionsFor("transmission").map((value) => (
          <option key={value} value={value}>
            {tEnum(dict, "transmission", value)}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label={t.filters.fuel}
        value={fuel}
        onChange={setFuel}
      >
        <option value="">{t.filters.allFuels}</option>
        {optionsFor("fuel").map((value) => (
          <option key={value} value={value}>
            {tEnum(dict, "fuel", value)}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        label={t.filters.location}
        value={location}
        onChange={setLocation}
      >
        <option value="">{t.filters.allLocations}</option>
        {locations.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </FilterSelect>

      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={resetFilters}>
          <X className="h-4 w-4" aria-hidden />
          {t.filters.clear}
        </Button>
      ) : null}

      <Button
        variant="secondary"
        size="sm"
        onClick={exportCsv}
        disabled={filtered.length === 0}
      >
        <Download className="h-4 w-4" aria-hidden />
        {t.exportCsv}
      </Button>
    </div>
  );

  return (
    <div className="[&_td]:px-3 [&_th]:px-3">
      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(row) => row.id}
        toolbar={toolbar}
        defaultPageSize={10}
        initialSort={{ key: "createdAt", dir: "desc" }}
        emptyIcon={Car}
        emptyTitle={
          rows.length === 0 ? t.emptyTitle : t.noResultsTitle
        }
        emptyDescription={
          rows.length === 0 ? t.emptyDescription : t.noResultsDescription
        }
      />
    </div>
  );
}
