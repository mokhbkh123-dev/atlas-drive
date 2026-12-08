"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ImageOff, MapPin, ShieldCheck } from "lucide-react";
import { getDict, tApiError, type Locale } from "@/i18n";
import { calculateRentalDuration } from "@/lib/booking-pricing";
import { CITY_AIRPORTS, cityKey } from "@/lib/locations";
import { TIME_OPTIONS, withTime } from "@/lib/utils";

type Car = {
  id: string;
  name: string | null;
  brand: string;
  model: string;
  images?: { url: string; isPrimary: boolean }[];
  dailyPrice1to6?: number;
  dailyPrice7plus?: number;
};

export default function BookingForm({
  cars,
  selectedCarId,
  lang,
  initialPickupDate = "",
  initialPickupTime = "10:00",
  initialReturnDate = "",
  initialReturnTime = "10:00",
  initialPickupLocation = "",
  initialReturnLocation = "",
}: {
  cars: Car[];
  selectedCarId?: string;
  lang: Locale;
  initialPickupDate?: string;
  initialPickupTime?: string;
  initialReturnDate?: string;
  initialReturnTime?: string;
  initialPickupLocation?: string;
  initialReturnLocation?: string;
}) {
  const dict = getDict(lang);
  const router = useRouter();
  const submitting = useRef(false);
  const locationOptions = CITY_AIRPORTS.map((airport) => ({
    value: airport.city,
    label: dict.search.airports[airport.key],
  }));
  const airportCity = (value: string) =>
    locationOptions.find(
      (option) => option.value === cityKey(value) || option.label === value.trim()
    )?.value ?? "";
  const [formData, setFormData] = useState({
    carId: selectedCarId || "",
    firstName: "",
    lastName: "",
    customerPhone: "",
    pickupDate: initialPickupDate,
    pickupTime: initialPickupTime,
    returnDate: initialReturnDate,
    returnTime: initialReturnTime,
    pickupLocation: airportCity(initialPickupLocation),
    returnLocation: airportCity(initialReturnLocation),
    customerNotes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const selectedCar = cars.find((c) => c.id === formData.carId);

  // The API receives the exact wall clock when a time was chosen; a bare date
  // stays a bare date, so older links keep the behaviour they had.
  const pickupAt = withTime(formData.pickupDate, formData.pickupTime);
  const returnAt = withTime(formData.returnDate, formData.returnTime);

  // Duration
  const rental = calculateRentalDuration(pickupAt ?? "", returnAt ?? "");
  const days = rental.days;

  // Client-side pricing calculation (mirrors server logic)
  const price1to6 = selectedCar?.dailyPrice1to6 ?? 0;
  const price7plus = selectedCar?.dailyPrice7plus ?? 0;
  const is7plus = days > 6;
  const pricing = {
    applicableDailyPrice: days > 0 ? (is7plus ? price7plus : price1to6) : 0,
    total: (days > 0 ? (is7plus ? price7plus : price1to6) : 0) * days,
    rateLabel:
      days <= 0
        ? ""
        : is7plus
          ? dict.booking.summary.pricing7plusLabel
          : dict.booking.summary.pricing1to6Label,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    setLoading(true);
    setError("");

    // Validate required fields
    if (!formData.carId) {
      setError(dict.booking?.errors?.selectCar || "Please select a car");
      setLoading(false);
      return;
    }
    if (!formData.firstName.trim()) {
      setError(dict.booking?.errors?.firstName || "First name is required");
      setLoading(false);
      return;
    }
    if (!formData.lastName.trim()) {
      setError(dict.booking?.errors?.lastName || "Last name is required");
      setLoading(false);
      return;
    }
    if (!formData.customerPhone.trim()) {
      setError(dict.booking?.errors?.phone || "Phone number is required");
      setLoading(false);
      return;
    }
    if (!formData.pickupDate) {
      setError(dict.booking?.errors?.pickupDate || "Pickup date is required");
      setLoading(false);
      return;
    }
    if (!formData.returnDate) {
      setError(dict.booking?.errors?.returnDate || "Return date is required");
      setLoading(false);
      return;
    }
    const pickupLocation =
      locationOptions.find((option) => option.value === formData.pickupLocation)?.label ?? "";
    const returnLocation =
      locationOptions.find((option) => option.value === formData.returnLocation)?.label ??
      pickupLocation;
    if (!pickupLocation) {
      setError(dict.booking?.errors?.pickupLocation || "Pickup location is required");
      setLoading(false);
      return;
    }

    const pickup = new Date(pickupAt ?? "");
    const ret = new Date(returnAt ?? "");
    if (ret <= pickup) {
      setError(dict.booking?.errors?.invalidDates || "Return date must be after pickup date");
      setLoading(false);
      return;
    }

    if (!rental.meetsMinimum) {
      setError(dict.booking.errors.minDuration);
      setLoading(false);
      return;
    }

    if (!selectedCar) {
      setError(dict.booking?.errors?.selectCar || "Please select a car");
      setLoading(false);
      return;
    }

    submitting.current = true;
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: formData.carId,
          customerName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          customerPhone: formData.customerPhone.trim(),
          customerEmail: null,
          pickupAt,
          returnAt,
          pickupLocation,
          returnLocation,
          customerNotes: formData.customerNotes.trim() || null,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(tApiError(dict, data?.code, { ...data, error: dict.booking.sendError }));
      } else if (data?.success === true && typeof data.publicRef === "string" && data.publicRef) {
        router.replace(`/${lang}/booking/confirmation?ref=${encodeURIComponent(data.publicRef)}`);
        return;
      } else {
        setError(dict.booking.sendError);
      }
    } catch {
      setError(dict.booking.sendError);
    }
    submitting.current = false;
    setLoading(false);
  };

  const carImage = selectedCar?.images?.find((img) => img.isPrimary) || selectedCar?.images?.[0];
  const carLabel = selectedCar?.name || (selectedCar ? `${selectedCar.brand} ${selectedCar.model}` : "");

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      // The browser's native bubble is not translated with the site; the
      // dictionary-driven messages below are, so they own validation.
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
    >
      {error && (
        <div
          ref={errorRef}
          role="alert"
          tabIndex={-1}
          className="scroll-mt-24 rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-700 lg:col-span-2"
        >
          {error}
        </div>
      )}

      <div className="card-site space-y-8 p-5 sm:p-7 lg:p-8">
        {/* Vehicle */}
        <section aria-labelledby="booking-vehicle">
          <div className="flex items-center justify-between gap-3">
            <h2 id="booking-vehicle" className="eyebrow">
              {dict.booking.labels.car}
            </h2>
            <Link
              href={`/${lang}/cars`}
              className="inline-flex min-h-8 items-center text-[10px] font-bold uppercase tracking-[0.14em] text-muted transition-colors hover:text-bronze-dark"
            >
              {dict.home.fleetSeeAll}
            </Link>
          </div>

          {selectedCar ? (
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-bronze/30 bg-bronze-soft p-3">
              {carImage ? (
                <img
                  src={carImage.url}
                  alt={carLabel}
                  className="vehicle-photo h-16 w-24 shrink-0 rounded-lg object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-cream-2">
                  <ShieldCheck className="h-5 w-5 text-bronze-dark" aria-hidden />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{carLabel}</p>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <label htmlFor="carId" className="sr-only">
                {dict.booking.labels.car}
              </label>
              <select
                id="carId"
                required
                value={formData.carId}
                onChange={(e) => setFormData({ ...formData, carId: e.target.value })}
                className="field"
              >
                <option value="">{dict.booking.carPlaceholder}</option>
                {cars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.name || `${car.brand} ${car.model}`}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        <div className="rule-gold" aria-hidden />

        {/* Personal details */}
        <section aria-labelledby="booking-contact" className="space-y-5">
          <h2 id="booking-contact" className="eyebrow">
            {dict.booking.firstName} · {dict.booking.lastName}
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="field-label mb-2">
                {dict.booking.firstName || "First Name"} <span className="text-bronze-dark">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                required
                autoComplete="given-name"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="field"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="field-label mb-2">
                {dict.booking.lastName || "Last Name"} <span className="text-bronze-dark">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                required
                autoComplete="family-name"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="customerPhone" className="field-label mb-2">
              {dict.booking.labels.phone} <span className="text-bronze-dark">*</span>
            </label>
            <input
              type="tel"
              id="customerPhone"
              required
              autoComplete="tel"
              inputMode="tel"
              value={formData.customerPhone}
              onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
              className="field"
            />
          </div>
        </section>

        <div className="rule-gold" aria-hidden />

        {/* Dates & locations */}
        <section aria-labelledby="booking-rental" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="booking-rental" className="eyebrow">
              {dict.booking.labels.pickupAt} · {dict.booking.labels.returnAt}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-bronze-dark" aria-hidden />
              {dict.booking.minDurationHint}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="pickupAt" className="field-label mb-2">
                {dict.booking.labels.pickupAt} <span className="text-bronze-dark">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="date"
                  id="pickupAt"
                  required
                  value={formData.pickupDate}
                  onChange={(e) => {
                    setFormData({ ...formData, pickupDate: e.target.value });
                    if (error) setError("");
                  }}
                  className="field min-w-0 flex-1 basis-32 [color-scheme:light] dark:[color-scheme:dark]"
                />
                <select
                  value={formData.pickupTime}
                  onChange={(e) => {
                    setFormData({ ...formData, pickupTime: e.target.value });
                    if (error) setError("");
                  }}
                  aria-label={dict.search.pickupTime}
                  className="field !w-[5.5rem] shrink-0 !px-2.5"
                >
                  <option value="">—</option>
                  {TIME_OPTIONS.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="returnAt" className="field-label mb-2">
                {dict.booking.labels.returnAt} <span className="text-bronze-dark">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="date"
                  id="returnAt"
                  required
                  min={formData.pickupDate || undefined}
                  value={formData.returnDate}
                  onChange={(e) => {
                    setFormData({ ...formData, returnDate: e.target.value });
                    if (error) setError("");
                  }}
                  className="field min-w-0 flex-1 basis-32 [color-scheme:light] dark:[color-scheme:dark]"
                />
                <select
                  value={formData.returnTime}
                  onChange={(e) => {
                    setFormData({ ...formData, returnTime: e.target.value });
                    if (error) setError("");
                  }}
                  aria-label={dict.search.returnTime}
                  className="field !w-[5.5rem] shrink-0 !px-2.5"
                >
                  <option value="">—</option>
                  {TIME_OPTIONS.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="pickupLocation" className="field-label mb-2">
                <MapPin className="h-3.5 w-3.5 text-bronze-dark" aria-hidden />
                {dict.booking.labels.pickupLocation} <span className="text-bronze-dark">*</span>
              </label>
              <select
                id="pickupLocation"
                required
                value={formData.pickupLocation}
                onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                className="field"
              >
                <option value="" />
                {locationOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="returnLocation" className="field-label mb-2">
                {dict.booking.labels.returnLocation}{" "}
                <span className="normal-case tracking-normal text-muted/70">
                  ({dict.booking.labels.optional})
                </span>
              </label>
              <select
                id="returnLocation"
                value={formData.returnLocation}
                onChange={(e) => setFormData({ ...formData, returnLocation: e.target.value })}
                className="field"
              >
                <option value="" />
                {locationOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="customerNotes" className="field-label mb-2">
              {dict.booking.labels.notes}
            </label>
            <textarea
              id="customerNotes"
              rows={3}
              value={formData.customerNotes}
              onChange={(e) => setFormData({ ...formData, customerNotes: e.target.value })}
              className="field resize-y"
            />
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        {selectedCar && (
          <div className="card-site overflow-hidden">
            <div className="vehicle-photo-frame relative aspect-[16/9] bg-cream-2">
              {carImage ? (
                <img
                  src={carImage.url}
                  alt={carLabel}
                  className="vehicle-photo h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <ImageOff className="h-8 w-8 text-line-strong" aria-hidden />
                </div>
              )}
            </div>
            <div className="border-t border-line px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-bronze-dark">
                {dict.booking.labels.car}
              </p>
              <p className="mt-1 truncate text-base font-semibold text-ink">{carLabel}</p>
            </div>
          </div>
        )}

        <div className="card-site p-5">
          <h3 className="eyebrow">{dict.booking.summary.heading}</h3>

          {selectedCar && formData.pickupDate && formData.returnDate && days > 0 ? (
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-bronze/30 bg-bronze-soft p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2 font-medium text-ink">
                    <span>{dict.booking.summary.dailyRate || "Tarif journalier :"}</span>
                    <span className="font-semibold">
                      {pricing.applicableDailyPrice.toFixed(2)} €
                      <span className="text-xs font-normal text-muted"> ({pricing.rateLabel})</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-medium text-ink">
                    <span>{dict.booking.summary.duration || "Durée :"}</span>
                    <span className="font-semibold">{days} {dict.booking.summary.daysLabel || "jours"}</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-bronze-dark">
                    <span>{dict.booking.summary.total || "Total :"}</span>
                    <span>{pricing.total.toFixed(2)} €</span>
                  </div>
                </div>
              </div>
              {!rental.meetsMinimum && (
                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-800">
                  {dict.booking.errors.minDuration}
                </p>
              )}
            </div>
          ) : formData.pickupDate && formData.returnDate ? (
            <div className="mt-4 space-y-2.5 text-sm">
              <p className="font-medium text-ink">
                {dict.booking.summary.days.replace("{days}", String(days))}
              </p>
              <p className="border-t border-line pt-3 text-xs leading-5 text-muted">
                {dict.booking.summary.priceOnRequest}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm leading-6 text-muted">{dict.booking.minDurationHint}</p>
          )}

          {formData.pickupDate && formData.returnDate && !rental.validRange && (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-5 text-amber-800">
              {dict.booking.errors.invalidDates}
            </p>
          )}

          <p className="mt-4 border-t border-line pt-3 text-[11px] leading-5 text-muted">
            {dict.booking.requestNote}
          </p>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-5 w-full !text-[11px] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {loading ? dict.booking.submitting : dict.booking.submit}
            {!loading && <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />}
          </button>
        </div>
      </aside>
    </form>
  );
}
