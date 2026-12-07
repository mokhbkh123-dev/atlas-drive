"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2 } from "lucide-react";

import { Button, Card, Field, Input, Select, useToast } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";
import { AdminPrice } from "@/components/admin/Currency";

type Option = { id: string; label: string; balance: number };

const METHODS = ["CASH", "BANK_TRANSFER", "CARD", "CHECK", "OTHER"] as const;

export default function PaymentForm({
  lang,
  options,
}: {
  lang: Locale;
  options: Option[];
}) {
  const dict = getDict(lang);
  const t = dict.payments.form;
  const router = useRouter();
  const toast = useToast();

  const [bookingId, setBookingId] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("CASH");
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);

  const selected = useMemo(
    () => options.find((option) => option.id === bookingId) ?? null,
    [options, bookingId]
  );

  function chooseBooking(id: string) {
    setBookingId(id);
    const option = options.find((item) => item.id === id);
    if (option) setAmount(String(option.balance));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!bookingId || !amount) {
      toast.error(t.required);
      return;
    }
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || (selected && value > selected.balance + 0.001)) {
      toast.error(t.invalidAmount);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: value,
          method,
          paidAt: new Date(`${paidAt}T12:00:00`).toISOString(),
          reference,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? t.error);
        return;
      }
      toast.success(t.success);
      setBookingId("");
      setAmount("");
      setReference("");
      router.refresh();
    } catch {
      toast.error(t.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-admin-ink">
        <CreditCard className="h-4 w-4 text-admin-gold-ink" aria-hidden />
        {t.title}
      </h2>
      <p className="mt-1 text-[11px] leading-4 text-admin-muted-2">{t.subtitle}</p>

      {options.length === 0 ? (
        <p className="mt-4 rounded-lg bg-admin-surface-elevated px-3 py-4 text-center text-xs text-admin-muted-2">
          {t.noBookings}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-3 space-y-3">
          <Field label={t.booking} htmlFor="payment-booking">
            <Select
              id="payment-booking"
              required
              value={bookingId}
              onChange={(event) => chooseBooking(event.target.value)}
            >
              <option value="">{t.selectBooking}</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          {selected ? (
            <p className="rounded-lg bg-admin-gold-soft px-3 py-2 text-[11px] text-admin-ink">
              {t.balance} :{" "}
              <span className="font-bold" dir="ltr">
                <AdminPrice amount={selected.balance} lang={lang} />
              </span>
            </p>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <Field label={t.amount} htmlFor="payment-amount">
              <Input
                id="payment-amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                dir="ltr"
              />
            </Field>
            <Field label={t.date} htmlFor="payment-date">
              <Input
                id="payment-date"
                type="date"
                value={paidAt}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setPaidAt(event.target.value)}
              />
            </Field>
          </div>

          <Field label={t.method} htmlFor="payment-method">
            <Select
              id="payment-method"
              value={method}
              onChange={(event) => setMethod(event.target.value as (typeof METHODS)[number])}
            >
              {METHODS.map((value) => (
                <option key={value} value={value}>
                  {dict.enums.paymentMethod[value]}
                </option>
              ))}
            </Select>
          </Field>

          <Field label={t.reference} htmlFor="payment-reference">
            <Input
              id="payment-reference"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              maxLength={60}
            />
          </Field>

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <CreditCard className="h-4 w-4" aria-hidden />
            )}
            {saving ? t.saving : t.submit}
          </Button>
        </form>
      )}
    </Card>
  );
}
