"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";

import {
  DamagesSection,
  PaymentSection,
  SecondDriverSection,
  TenantSection,
  VehicleSection,
  type ContractFields,
} from "./ContractSections";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";
import { AdminPrice } from "@/components/admin/Currency";

/** Vehicle details snapshotted on the contract, as form-friendly strings. */
type CarDetails = { plateNumber: string; category: string; fuel: string; mileage: string };
/** What the customer record knows about the tenant. */
type TenantDetails = { name: string; phone: string; email: string; licenseNumber: string };

type CarOption = CarDetails & { id: string; label: string; dailyPrice: number; deposit: number };
type CustomerOption = TenantDetails & { id: string };
type BookingOption = CarDetails & {
  id: string;
  ref: string;
  customerId: string | null;
  tenant: TenantDetails;
  carId: string;
  pickupAt: string;
  returnAt: string;
  pickupLocation: string;
  returnLocation: string;
  dailyPrice: number;
  deposit: number;
};

/** The whole contract in one submission: the rental terms plus the agreement fields. */
type Values = ContractFields & {
  bookingId: string;
  carId: string;
  customerId: string;
  startAt: string;
  endAt: string;
  dailyRate: string;
  pickupLocation: string;
  returnLocation: string;
  notes: string;
};

const EMPTY_AGREEMENT: ContractFields = {
  customerFirstName: "",
  customerLastName: "",
  customerPhone: "",
  customerEmail: "",
  customerAddress: "",
  customerBirthDate: "",
  customerCin: "",
  customerCinIssuedAt: "",
  customerLicense: "",
  customerLicenseAt: "",
  secondDriverName: "",
  secondDriverLicense: "",
  secondDriverLicenseAt: "",
  secondDriverLicensePlace: "",
  carPlate: "",
  carCategory: "",
  carFuel: "",
  fuelLevel: "",
  equipment: [],
  kmStart: "",
  kmReturn: "",
  observations: "",
  damages: [],
  insuranceAllRisk: false,
  insurancePassengers: false,
  deposit: "0",
  checkNumber: "",
  paymentNote: "",
};

function toLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

/** The customer record stores a single full name; the agreement splits it. */
function splitName(full: string): { firstName: string; lastName: string } {
  const trimmed = full.trim();
  if (!trimmed) return { firstName: "", lastName: "" };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

function vehiclePatch(car: CarDetails): Partial<ContractFields> {
  return {
    carPlate: car.plateNumber,
    carCategory: car.category,
    carFuel: car.fuel,
    kmStart: car.mileage,
  };
}

function tenantPatch(tenant: TenantDetails): Partial<ContractFields> {
  const { firstName, lastName } = splitName(tenant.name);
  return {
    customerFirstName: firstName,
    customerLastName: lastName,
    customerPhone: tenant.phone,
    customerEmail: tenant.email,
    customerLicense: tenant.licenseNumber,
  };
}

export default function ContractForm({
  lang,
  cars,
  customers,
  bookings,
}: {
  lang: Locale;
  cars: CarOption[];
  customers: CustomerOption[];
  bookings: BookingOption[];
}) {
  const dict = getDict(lang);
  const t = dict.contracts.form;
  const router = useRouter();

  const [values, setValues] = useState<Values>({
    ...EMPTY_AGREEMENT,
    bookingId: "",
    carId: "",
    customerId: "",
    startAt: "",
    endAt: "",
    dailyRate: "",
    pickupLocation: "",
    returnLocation: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBooking = bookings.find((booking) => booking.id === values.bookingId) ?? null;

  const patch = (changes: Partial<Values>) =>
    setValues((current) => ({ ...current, ...changes }));

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  function chooseBooking(id: string) {
    const booking = bookings.find((item) => item.id === id);
    patch({
      bookingId: id,
      // Detaching the booking keeps the data it prefilled; only a new
      // selection replaces it.
      ...(booking
        ? {
            customerId: booking.customerId ?? "",
            carId: booking.carId,
            startAt: toLocalInput(booking.pickupAt),
            endAt: toLocalInput(booking.returnAt),
            dailyRate: String(booking.dailyPrice),
            deposit: String(booking.deposit),
            pickupLocation: booking.pickupLocation,
            returnLocation: booking.returnLocation,
            ...vehiclePatch(booking),
            ...tenantPatch(booking.tenant),
          }
        : {}),
    });
  }

  function chooseCar(id: string) {
    const car = cars.find((item) => item.id === id);
    patch({ carId: id, ...(car ? vehiclePatch(car) : {}) });
    if (!car) return;
    // Catalog prices are defaults: never overwrite what is already typed.
    if (!values.dailyRate) set("dailyRate", String(car.dailyPrice));
    if (!values.deposit || values.deposit === "0") set("deposit", String(car.deposit));
  }

  function chooseCustomer(id: string) {
    const customer = customers.find((item) => item.id === id);
    patch({ customerId: id, ...(customer ? tenantPatch(customer) : {}) });
  }

  const days = useMemo(() => {
    if (!values.startAt || !values.endAt) return 0;
    const start = new Date(values.startAt).getTime();
    const end = new Date(values.endAt).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
    return Math.max(1, Math.ceil((end - start) / 86_400_000));
  }, [values.startAt, values.endAt]);

  const total = days * (Number(values.dailyRate) || 0);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!values.carId || !values.startAt || !values.endAt || !values.dailyRate) {
      setError(t.required);
      return;
    }
    if (new Date(values.endAt) <= new Date(values.startAt)) {
      setError(t.invalidDates);
      return;
    }
    const { bookingId, carId, customerId, pickupLocation, returnLocation, notes, startAt, endAt, dailyRate, ...agreement } = values;
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingId || undefined,
          customerId: customerId || undefined,
          carId,
          startAt: new Date(values.startAt).toISOString(),
          endAt: new Date(values.endAt).toISOString(),
          dailyRate: Number(values.dailyRate),
          pickupLocation,
          returnLocation,
          notes,
          ...agreement,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? t.error);
        return;
      }
      router.push(`/${lang}/admin/contracts/${data.contract.id}`);
    } catch {
      setError(t.error);
    } finally {
      setSubmitting(false);
    }
  }

  const editor = dict.contracts.detail.editor;

  return (
    <div className="space-y-4">
      <div>
        <Link
          href={`/${lang}/admin/contracts`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-muted transition-colors hover:text-admin-gold-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          {dict.contracts.detail.back}
        </Link>
        <h1 className="mt-2 flex items-center gap-2 text-lg font-semibold text-admin-ink">
          <FileText className="h-5 w-5 text-admin-gold-ink" aria-hidden />
          {t.title}
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-admin-muted-2">{t.subtitle}</p>
      </div>

      <form onSubmit={submit}>
        <Card className="p-5">
          <section className="mt-5 first:mt-0">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
              {t.rental}
            </h3>
            <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Field label={t.booking} htmlFor="contract-booking" className="md:col-span-2">
                <Select id="contract-booking" value={values.bookingId} onChange={(e) => chooseBooking(e.target.value)}>
                  <option value="">{t.noBooking}</option>
                  {bookings.map((booking) => (
                    <option key={booking.id} value={booking.id}>
                      {booking.ref} — {booking.tenant.name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label={t.car} htmlFor="contract-car">
                <Select id="contract-car" required value={values.carId} onChange={(e) => chooseCar(e.target.value)}>
                  <option value="">{t.selectCar}</option>
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.label}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label={t.customer} htmlFor="contract-customer">
                <Select
                  id="contract-customer"
                  value={values.customerId}
                  disabled={Boolean(selectedBooking)}
                  onChange={(e) => chooseCustomer(e.target.value)}
                >
                  <option value="">{t.noCustomer}</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label={t.startAt} htmlFor="contract-start">
                <Input
                  id="contract-start"
                  type="datetime-local"
                  required
                  value={values.startAt}
                  onChange={(e) => set("startAt", e.target.value)}
                />
              </Field>

              <Field label={t.endAt} htmlFor="contract-end">
                <Input
                  id="contract-end"
                  type="datetime-local"
                  required
                  value={values.endAt}
                  onChange={(e) => set("endAt", e.target.value)}
                />
              </Field>

              <Field label={t.dailyRate} htmlFor="contract-rate">
                <Input
                  id="contract-rate"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={values.dailyRate}
                  onChange={(e) => set("dailyRate", e.target.value)}
                  dir="ltr"
                />
              </Field>

              <Field label={t.pickupLocation} htmlFor="contract-pickup">
                <Input
                  id="contract-pickup"
                  value={values.pickupLocation}
                  onChange={(e) => set("pickupLocation", e.target.value)}
                />
              </Field>

              <Field label={t.returnLocation} htmlFor="contract-return">
                <Input
                  id="contract-return"
                  value={values.returnLocation}
                  onChange={(e) => set("returnLocation", e.target.value)}
                />
              </Field>

              <Field label={t.notes} htmlFor="contract-notes" className="md:col-span-2 xl:col-span-3">
                <Textarea
                  id="contract-notes"
                  value={values.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  rows={3}
                />
              </Field>
            </div>
          </section>

          <TenantSection t={editor} values={values} set={set} />
          <SecondDriverSection t={editor} values={values} set={set} />
          <VehicleSection t={editor} values={values} set={set} />
          <DamagesSection t={editor} values={values} set={set} />
          <PaymentSection t={editor} values={values} set={set} />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-line bg-admin-surface-elevated px-4 py-3">
            <div className="text-xs text-admin-muted">
              {t.preview}
              <span className="ms-2 text-base font-bold text-admin-ink" dir="ltr">
                <AdminPrice amount={total} lang={lang} />
              </span>
              {days > 0 ? (
                <span className="ms-2 text-[11px] text-admin-muted-2" dir="ltr">
                  {days} × <AdminPrice amount={Number(values.dailyRate) || 0} lang={lang} />
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/${lang}/admin/contracts`}
                className="rounded-lg border border-admin-line px-3 py-2 text-xs font-medium text-admin-muted hover:bg-admin-surface"
              >
                {t.cancel}
              </Link>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <FileText className="h-4 w-4" aria-hidden />
                )}
                {submitting ? t.saving : t.submit}
              </Button>
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-3 text-xs font-medium text-admin-danger-ink">
              {error}
            </p>
          ) : null}
        </Card>
      </form>
    </div>
  );
}
