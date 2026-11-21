"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";

import { Button, Card, Field, Input, Select, Textarea } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";
import { formatCurrency } from "@/lib/utils";

type CarOption = { id: string; label: string; dailyPrice: number; deposit: number };
type CustomerOption = { id: string; name: string };
type BookingOption = {
  id: string;
  ref: string;
  customerId: string | null;
  customerName: string;
  carId: string;
  pickupAt: string;
  returnAt: string;
  pickupLocation: string;
  returnLocation: string;
  dailyPrice: number;
  deposit: number;
};

function toLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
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

  const [bookingId, setBookingId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [carId, setCarId] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [deposit, setDeposit] = useState("0");
  const [pickupLocation, setPickupLocation] = useState("");
  const [returnLocation, setReturnLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBooking = bookings.find((booking) => booking.id === bookingId) ?? null;

  function chooseBooking(id: string) {
    setBookingId(id);
    const booking = bookings.find((item) => item.id === id);
    if (!booking) return;
    setCustomerId(booking.customerId ?? "");
    setCarId(booking.carId);
    setStartAt(toLocalInput(booking.pickupAt));
    setEndAt(toLocalInput(booking.returnAt));
    setDailyRate(String(booking.dailyPrice));
    setDeposit(String(booking.deposit));
    setPickupLocation(booking.pickupLocation);
    setReturnLocation(booking.returnLocation);
  }

  function chooseCar(id: string) {
    setCarId(id);
    const car = cars.find((item) => item.id === id);
    if (!car) return;
    if (!dailyRate) setDailyRate(String(car.dailyPrice));
    if (deposit === "0" || !deposit) setDeposit(String(car.deposit));
  }

  const days = useMemo(() => {
    if (!startAt || !endAt) return 0;
    const start = new Date(startAt).getTime();
    const end = new Date(endAt).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
    return Math.max(1, Math.ceil((end - start) / 86_400_000));
  }, [startAt, endAt]);

  const total = days * (Number(dailyRate) || 0);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!carId || !startAt || !endAt || !dailyRate) {
      setError(t.required);
      return;
    }
    if (new Date(endAt) <= new Date(startAt)) {
      setError(t.invalidDates);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingId || undefined,
          customerId: customerId || undefined,
          carId,
          startAt: new Date(startAt).toISOString(),
          endAt: new Date(endAt).toISOString(),
          dailyRate: Number(dailyRate),
          deposit: Number(deposit) || 0,
          pickupLocation,
          returnLocation,
          notes,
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

  return (
    <div className="space-y-4">
      <div>
        <Link
          href={`/${lang}/admin/contracts`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-muted transition-colors hover:text-admin-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          {dict.contracts.detail.back}
        </Link>
        <h1 className="mt-2 flex items-center gap-2 text-lg font-semibold text-admin-ink">
          <FileText className="h-5 w-5 text-admin-gold" aria-hidden />
          {t.title}
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-admin-muted-2">{t.subtitle}</p>
      </div>

      <form onSubmit={submit}>
        <Card className="p-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label={t.booking} htmlFor="contract-booking" className="md:col-span-2">
              <Select id="contract-booking" value={bookingId} onChange={(e) => chooseBooking(e.target.value)}>
                <option value="">{t.noBooking}</option>
                {bookings.map((booking) => (
                  <option key={booking.id} value={booking.id}>
                    {booking.ref} — {booking.customerName}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label={t.car} htmlFor="contract-car">
              <Select id="contract-car" required value={carId} onChange={(e) => chooseCar(e.target.value)}>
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
                value={customerId}
                disabled={Boolean(selectedBooking)}
                onChange={(e) => setCustomerId(e.target.value)}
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
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
            </Field>

            <Field label={t.endAt} htmlFor="contract-end">
              <Input
                id="contract-end"
                type="datetime-local"
                required
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
              />
            </Field>

            <Field label={t.dailyRate} htmlFor="contract-rate">
              <Input
                id="contract-rate"
                type="number"
                min="0"
                step="0.01"
                required
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
                dir="ltr"
              />
            </Field>

            <Field label={t.deposit} htmlFor="contract-deposit">
              <Input
                id="contract-deposit"
                type="number"
                min="0"
                step="0.01"
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                dir="ltr"
              />
            </Field>

            <Field label={t.pickupLocation} htmlFor="contract-pickup">
              <Input
                id="contract-pickup"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
              />
            </Field>

            <Field label={t.returnLocation} htmlFor="contract-return">
              <Input
                id="contract-return"
                value={returnLocation}
                onChange={(e) => setReturnLocation(e.target.value)}
              />
            </Field>

            <Field label={t.notes} htmlFor="contract-notes" className="md:col-span-2 xl:col-span-3">
              <Textarea
                id="contract-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </Field>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-line bg-admin-surface-2 px-4 py-3">
            <div className="text-xs text-admin-muted">
              {t.preview}
              <span className="ms-2 text-base font-bold text-admin-ink" dir="ltr">
                {formatCurrency(total, lang)}
              </span>
              {days > 0 ? (
                <span className="ms-2 text-[11px] text-admin-muted-2" dir="ltr">
                  {days} × {formatCurrency(Number(dailyRate) || 0, lang)}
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
            <p role="alert" className="mt-3 text-xs font-medium text-admin-danger">
              {error}
            </p>
          ) : null}
        </Card>
      </form>
    </div>
  );
}
