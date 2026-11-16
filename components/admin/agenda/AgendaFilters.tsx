import type { BookingStatus } from "@prisma/client";
import { Search, XCircle } from "lucide-react";

import { getDict, tEnum, type Locale } from "@/i18n";
import { inputClass, buttonClass } from "@/components/admin/ui";
import type { AgendaAgency } from "./types";
import type { AgendaView } from "@/lib/agenda";

/**
 * Filters of the reservations board.
 *
 * A plain GET form: the criteria live in the URL, so a filtered agenda stays
 * shareable, reloadable and readable by the agenda links (which carry them
 * along) without any client-side state to keep in sync.
 */

const STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "IN_PROGRESS",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

type CarOption = { id: string; label: string };

export default function AgendaFilters({
  lang,
  view,
  anchorIso,
  status,
  carId,
  locationId,
  q,
  cars,
  agencies,
}: {
  lang: Locale;
  view: AgendaView;
  anchorIso: string;
  status: string;
  carId: string;
  locationId: string;
  q: string;
  cars: CarOption[];
  agencies: AgendaAgency[];
}) {
  const dict = getDict(lang);
  const t = dict.reservations.agenda.filters;

  const isFiltered = Boolean(status || carId || locationId || q);

  return (
    <form
      method="get"
      className="flex flex-wrap items-center gap-2 rounded-xl border border-admin-line bg-admin-surface px-3 py-2.5"
    >
      {/* The view and its anchor ride along, so filtering never drops the
          administrator back to the current week. */}
      <input type="hidden" name="view" value={view} />
      <input type="hidden" name="date" value={anchorIso} />

      <label className="sr-only" htmlFor="agenda-status">
        {t.status}
      </label>
      <select
        id="agenda-status"
        name="status"
        defaultValue={status}
        className={`${inputClass} w-auto`}
      >
        <option value="">{t.allStatuses}</option>
        {STATUSES.map((value) => (
          <option key={value} value={value}>
            {tEnum(dict, "bookingStatus", value)}
          </option>
        ))}
      </select>

      <label className="sr-only" htmlFor="agenda-car">
        {t.vehicle}
      </label>
      <select
        id="agenda-car"
        name="carId"
        defaultValue={carId}
        className={`${inputClass} max-w-52 w-auto`}
      >
        <option value="">{t.allVehicles}</option>
        {cars.map((car) => (
          <option key={car.id} value={car.id}>
            {car.label}
          </option>
        ))}
      </select>

      {agencies.length > 0 && (
        <>
          <label className="sr-only" htmlFor="agenda-agency">
            {t.agency}
          </label>
          <select
            id="agenda-agency"
            name="locationId"
            defaultValue={locationId}
            className={`${inputClass} w-auto`}
          >
            <option value="">{t.allAgencies}</option>
            {agencies.map((agency) => (
              <option key={agency.id} value={agency.id}>
                {agency.name}
              </option>
            ))}
          </select>
        </>
      )}

      <label className="sr-only" htmlFor="agenda-q">
        {t.search}
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-admin-muted-2 start-2.5 h-3.5 w-3.5"
          aria-hidden
        />
        <input
          id="agenda-q"
          type="search"
          name="q"
          defaultValue={q}
          maxLength={60}
          placeholder={t.search}
          className={`${inputClass} w-56 ps-8`}
        />
      </div>

      <button type="submit" className={buttonClass("primary", "sm")}>
        {t.apply}
      </button>

      {isFiltered && (
        <a
          href={`/${lang}/admin/bookings?view=${view}&date=${anchorIso}`}
          className={`${buttonClass("ghost", "sm")} inline-flex items-center gap-1.5`}
        >
          <XCircle className="h-3.5 w-3.5" aria-hidden />
          {t.reset}
        </a>
      )}
    </form>
  );
}
