"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import {
  CalendarDays,
  ChevronDown,
  Clock,
  MapPin,
  Search,
} from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { CITY_AIRPORTS, cityKey } from "@/lib/locations";
import { TIME_OPTIONS } from "@/lib/utils";

type SearchOption = { value: string; label: string };

/**
 * Rental search. It filters the fleet listing and carries the whole journey —
 * both places, both dates and both hours — through to the booking request.
 * `variant="hero"` draws the compact bar that straddles the home hero.
 */
export default function SearchBar({
  lang,
  initialCategory = "",
  initialCity = "",
  initialReturnCity = "",
  initialPickupDate = "",
  initialPickupTime = "",
  initialReturnDate = "",
  initialReturnTime = "",
  variant = "default",
}: {
  lang: Locale;
  initialCategory?: string;
  initialCity?: string;
  initialReturnCity?: string;
  initialPickupDate?: string;
  initialPickupTime?: string;
  initialReturnDate?: string;
  initialReturnTime?: string;
  variant?: "default" | "hero";
}) {
  const dict = getDict(lang);
  const router = useRouter();

  const airports = CITY_AIRPORTS.map((airport) => ({
    value: airport.city,
    label: dict.search.airports[airport.key],
  }));
  const airportCity = (value: string) =>
    airports.find(
      (option) => option.value === cityKey(value) || option.label === value.trim()
    )?.value ?? "";

  const [pickupCity, setPickupCity] = useState(() => airportCity(initialCity));
  const [returnCity, setReturnCity] = useState(() => airportCity(initialReturnCity));
  const [pickupDate, setPickupDate] = useState(initialPickupDate);
  const [pickupTime, setPickupTime] = useState(initialPickupTime || "10:00");
  const [returnDate, setReturnDate] = useState(initialReturnDate);
  const [returnTime, setReturnTime] = useState(initialReturnTime || "10:00");
  const [category] = useState(initialCategory);
  const [error, setError] = useState("");

  const labelOf = (value: string) =>
    airports.find((option) => option.value === value)?.label ?? "";
  const isAirport = (value: string) => airports.some((option) => option.value === value);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (variant === "hero" && pickupDate && returnDate && returnDate <= pickupDate) {
      setError(dict.booking.errors.invalidDates);
      return;
    }
    setError("");

    const params = new URLSearchParams();
    if (category) params.set("category", category);

    if (pickupCity) {
      params.set("city", pickupCity);
      if (isAirport(pickupCity)) params.set("pickupLocation", labelOf(pickupCity));
    }
    if (returnCity) {
      params.set("returnCity", returnCity);
      if (isAirport(returnCity)) params.set("returnLocation", labelOf(returnCity));
    }

    if (pickupDate) {
      params.set("pickupDate", pickupDate);
      if (pickupTime) params.set("pickupTime", pickupTime);
    }
    if (returnDate) {
      params.set("returnDate", returnDate);
      if (returnTime) params.set("returnTime", returnTime);
    }

    const query = params.toString();
    router.push(`/${lang}/cars${query ? `?${query}` : ""}`);
  };

  if (variant === "hero") {
    // Refs pour forcer le focus sur les inputs/selects lors du clic sur le label/chevron
    const pickupCityRef = useRef<HTMLSelectElement>(null);
    const pickupDateRef = useRef<HTMLInputElement>(null);
    const pickupTimeRef = useRef<HTMLSelectElement>(null);
    const returnCityRef = useRef<HTMLSelectElement>(null);
    const returnDateRef = useRef<HTMLInputElement>(null);
    const returnTimeRef = useRef<HTMLSelectElement>(null);

    const focusPickupCity = () => pickupCityRef.current?.focus();
    const focusPickupDate = () => pickupDateRef.current?.focus();
    const focusPickupTime = () => pickupTimeRef.current?.focus();
    const focusReturnCity = () => returnCityRef.current?.focus();
    const focusReturnDate = () => returnDateRef.current?.focus();
    const focusReturnTime = () => returnTimeRef.current?.focus();

    return (
      <form onSubmit={submit} className="booking-bar gestcar-home-booking-bar" noValidate>
        <label
          className="booking-field booking-field--pickup cursor-pointer"
          onClick={focusPickupCity}
        >
          <span className="booking-field-icon">
            <MapPin aria-hidden />
          </span>
          <span className="booking-field-text">
            <span className="booking-field-label">{dict.search.pickupLocation}</span>
            <select
              ref={pickupCityRef}
              value={pickupCity}
              onChange={(event) => setPickupCity(event.target.value)}
              onClick={(event) => event.stopPropagation()}
              aria-label={dict.search.pickupLocation}
              className="booking-select"
            >
              <option value="">{dict.search.selectLocation}</option>
              <LocationOptions
                airports={airports}
                airportsLabel={dict.search.airportsGroup}
              />
            </select>
          </span>
          <ChevronDown className="booking-chevron cursor-pointer" aria-hidden />
        </label>

        <label
          className="booking-field booking-field--pdate cursor-pointer"
          onClick={focusPickupDate}
        >
          <span className="booking-field-icon">
            <CalendarDays aria-hidden />
          </span>
          <span className="booking-field-text">
            <span className="booking-field-label">{dict.search.pickupDate}</span>
            <span className="booking-date-row">
              <input
                ref={pickupDateRef}
                type="date"
                name="pickupDate"
                value={pickupDate}
                onChange={(event) => setPickupDate(event.target.value)}
                onClick={(event) => event.stopPropagation()}
                aria-label={dict.search.pickupDate}
                className="booking-date"
              />
              <span className="booking-time cursor-pointer" onClick={focusPickupTime}>
                <Clock className="booking-clock" aria-hidden />
                <select
                  ref={pickupTimeRef}
                  value={pickupTime}
                  onChange={(event) => setPickupTime(event.target.value)}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={dict.search.pickupTime}
                  className="booking-time-select"
                >
                  <option value="">—</option>
                  <TimeOptions />
                </select>
              </span>
            </span>
          </span>
          <ChevronDown className="booking-chevron cursor-pointer" aria-hidden />
        </label>

        <label
          className="booking-field booking-field--return cursor-pointer"
          onClick={focusReturnCity}
        >
          <span className="booking-field-icon">
            <MapPin aria-hidden />
          </span>
          <span className="booking-field-text">
            <span className="booking-field-label">{dict.search.dropoffLocation}</span>
            <select
              ref={returnCityRef}
              value={returnCity}
              onChange={(event) => setReturnCity(event.target.value)}
              onClick={(event) => event.stopPropagation()}
              aria-label={dict.search.dropoffLocation}
              className="booking-select"
            >
              <option value="">{dict.search.selectLocation}</option>
              <LocationOptions
                airports={airports}
                airportsLabel={dict.search.airportsGroup}
              />
            </select>
          </span>
          <ChevronDown className="booking-chevron cursor-pointer" aria-hidden />
        </label>

        <label
          className="booking-field booking-field--rdate cursor-pointer"
          onClick={focusReturnDate}
        >
          <span className="booking-field-icon">
            <CalendarDays aria-hidden />
          </span>
          <span className="booking-field-text">
            <span className="booking-field-label">{dict.search.returnDate}</span>
            <span className="booking-date-row">
              <input
                ref={returnDateRef}
                type="date"
                name="returnDate"
                value={returnDate}
                min={pickupDate || undefined}
                onChange={(event) => setReturnDate(event.target.value)}
                onClick={(event) => event.stopPropagation()}
                aria-label={dict.search.returnDate}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "search-date-error" : undefined}
                className="booking-date"
              />
              <span className="booking-time cursor-pointer" onClick={focusReturnTime}>
                <Clock className="booking-clock" aria-hidden />
                <select
                  ref={returnTimeRef}
                  value={returnTime}
                  onChange={(event) => setReturnTime(event.target.value)}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={dict.search.returnTime}
                  className="booking-time-select"
                >
                  <option value="">—</option>
                  <TimeOptions />
                </select>
              </span>
            </span>
          </span>
          <ChevronDown className="booking-chevron cursor-pointer" aria-hidden />
        </label>

        <button type="submit" className="booking-submit">
          <Search aria-hidden />
          <span>{dict.search.submit}</span>
        </button>

        {error ? (
          <p id="search-date-error" className="booking-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="public-search rounded-xl border border-line bg-paper p-2 shadow-[var(--shadow-raised)] lg:min-h-[118px] lg:rounded-[20px] lg:p-3 lg:shadow-[0_12px_30px_rgba(0,0,0,0.12)] xl:p-3.5"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-[1fr_1.2fr_1fr_1.2fr_210px] lg:gap-0 xl:grid-cols-[1fr_1.25fr_1fr_1.25fr_230px]">
        <Field
          className="order-1 sm:order-none"
          icon={<MapPin className="h-4 w-4" aria-hidden />}
          label={dict.search.pickupLocation}
        >
          <Select
            value={pickupCity}
            onChange={setPickupCity}
            label={dict.search.pickupLocation}
            placeholder={dict.search.selectLocation}
            airports={airports}
            airportsLabel={dict.search.airportsGroup}
          />
        </Field>

        <Field
          className="order-3 sm:order-none"
          icon={<CalendarDays className="h-4 w-4" aria-hidden />}
          label={dict.search.pickupDate}
        >
          <input
            type="date"
            name="pickupDate"
            value={pickupDate}
            onChange={(event) => setPickupDate(event.target.value)}
            aria-label={dict.search.pickupDate}
            className="w-full min-w-0 bg-transparent text-[11px] font-semibold text-ink focus:outline-none min-[375px]:w-auto min-[375px]:flex-1 sm:text-[13px] lg:max-w-[110px] lg:text-[13px] xl:max-w-[142px] xl:text-[17px] [color-scheme:light] dark:[color-scheme:dark]"
          />
          <TimeSelect value={pickupTime} onChange={setPickupTime} label={dict.search.pickupTime} />
        </Field>

        <Field
          className="order-2 sm:order-none"
          icon={<MapPin className="h-4 w-4" aria-hidden />}
          label={dict.search.dropoffLocation}
        >
          <Select
            value={returnCity}
            onChange={setReturnCity}
            label={dict.search.dropoffLocation}
            placeholder={dict.search.selectLocation}
            airports={airports}
            airportsLabel={dict.search.airportsGroup}
          />
        </Field>

        <Field
          className="order-4 sm:order-none"
          icon={<CalendarDays className="h-4 w-4" aria-hidden />}
          label={dict.search.returnDate}
        >
          <input
            type="date"
            name="returnDate"
            value={returnDate}
            min={pickupDate || undefined}
            onChange={(event) => setReturnDate(event.target.value)}
            aria-label={dict.search.returnDate}
            className="w-full min-w-0 bg-transparent text-[11px] font-semibold text-ink focus:outline-none min-[375px]:w-auto min-[375px]:flex-1 sm:text-[13px] lg:max-w-[110px] lg:text-[13px] xl:max-w-[142px] xl:text-[17px] [color-scheme:light] dark:[color-scheme:dark]"
          />
          <TimeSelect value={returnTime} onChange={setReturnTime} label={dict.search.returnTime} />
        </Field>

        <button
          type="submit"
          className="btn-primary order-5 col-span-2 min-h-12 w-full !text-[13px] sm:order-none sm:min-h-[3.25rem] lg:col-span-1 lg:ms-2 lg:h-[86px] lg:min-h-[86px] lg:w-[calc(100%-0.5rem)] lg:self-center lg:!rounded-xl lg:!border-[#F2B94B] lg:!bg-[#F2B94B] lg:!text-[18px] lg:hover:!border-[#F6C969] lg:hover:!bg-[#F6C969]"
        >
          <Search className="h-4 w-4 lg:h-6 lg:w-6" aria-hidden />
          <span>{dict.search.submit}</span>
        </button>
      </div>
    </form>
  );
}

function LocationOptions({
  airports,
  airportsLabel,
}: {
  airports: SearchOption[];
  airportsLabel: string;
}) {
  return (
    <optgroup label={airportsLabel}>
      {airports.map((option) => (
        <option key={`airport-${option.value}`} value={option.value}>
          {option.label}
        </option>
      ))}
    </optgroup>
  );
}

function TimeOptions() {
  return (
    <>
      {TIME_OPTIONS.map((time) => (
        <option key={time} value={time}>
          {time}
        </option>
      ))}
    </>
  );
}

function Field({
  icon,
  label,
  children,
  className = "",
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`flex min-h-[3.5rem] min-w-0 cursor-pointer items-center gap-0.5 rounded-lg border border-line/70 px-2 py-1.5 transition-colors hover:border-line-strong focus-within:border-bronze/70 focus-within:bg-cream/40 sm:min-h-[3.75rem] sm:gap-2 sm:px-3 sm:py-2 lg:min-h-[94px] lg:gap-1.5 lg:rounded-none lg:border-0 lg:border-e lg:border-line/80 lg:px-2.5 lg:py-0 lg:hover:bg-cream/40 lg:focus-within:bg-cream/40 lg:last-of-type:border-e-0 xl:gap-3.5 xl:px-5 ${className}`}
    >
      <span className="shrink-0 text-accent [&>svg]:h-3 [&>svg]:w-3 sm:[&>svg]:h-4 sm:[&>svg]:w-4 lg:text-[#E5A91E] lg:[&>svg]:h-6 lg:[&>svg]:w-6 lg:[&>svg]:[stroke-width:2.2] xl:[&>svg]:h-8 xl:[&>svg]:w-8">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[8.5px] font-bold uppercase tracking-[0.04em] text-muted sm:text-[9.5px] sm:tracking-[0.13em] lg:text-[11px] lg:tracking-[0.05em] lg:text-[#687584] lg:leading-4 lg:dark:text-[#93a5ba] xl:text-[12.5px] xl:tracking-[1px] xl:leading-5">
          {label}
        </span>
        <span className="mt-0.5 flex min-w-0 flex-col items-start gap-0.5 min-[375px]:flex-row min-[375px]:flex-wrap min-[375px]:items-center min-[375px]:gap-x-1.5 min-[375px]:gap-y-0.5 sm:mt-1 sm:gap-1.5 lg:mt-1 lg:flex-nowrap lg:gap-2">
          {children}
        </span>
      </span>
    </label>
  );
}

function Select({
  value,
  onChange,
  label,
  placeholder,
  airports,
  airportsLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  airports: SearchOption[];
  airportsLabel: string;
}) {
  return (
    <span className="relative flex min-w-0 flex-1 items-center">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="w-full min-w-0 appearance-none truncate bg-transparent pe-3 text-[11px] font-semibold text-ink focus:outline-none sm:pe-5 sm:text-[13px] lg:text-[13px] xl:text-[17px]"
      >
        <option value="">{placeholder}</option>
        <LocationOptions airports={airports} airportsLabel={airportsLabel} />
      </select>
      <ChevronDown
        className="pointer-events-none absolute end-0 h-3 w-3 text-muted sm:h-3.5 sm:w-3.5"
        aria-hidden
      />
    </span>
  );
}

function TimeSelect({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <span className="flex items-center gap-1 sm:shrink-0 sm:border-s sm:border-line sm:ps-1.5 lg:gap-1 lg:ps-1.5">
      <Clock className="inline-block h-3 w-3 text-muted lg:hidden" aria-hidden />
      <span className="relative inline-flex items-center">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={label}
          className="appearance-none bg-transparent pe-2.5 text-[10.5px] font-semibold text-ink focus:outline-none sm:pe-3 sm:text-[13px] lg:pe-3.5 lg:text-[12.5px] xl:pe-4 xl:text-[15px]"
        >
          <option value="">—</option>
          <TimeOptions />
        </select>
        <ChevronDown
          className="pointer-events-none absolute end-0 h-3 w-3 text-muted"
          aria-hidden
        />
      </span>
    </span>
  );
}
