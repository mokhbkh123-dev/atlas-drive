"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";

import { Button, Card, Field, Input, Select, Textarea, useToast } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";

const CATEGORIES = [
  "SERVICE",
  "FUEL",
  "INSURANCE",
  "TAXES",
  "PARKING",
  "CLEANING",
  "TOWING",
  "OTHER",
] as const;
const METHODS = ["CASH", "BANK_TRANSFER", "CARD", "CHECK", "OTHER"] as const;

export default function ExpenseForm({
  lang,
  cars,
}: {
  lang: Locale;
  cars: { id: string; label: string }[];
}) {
  const dict = getDict(lang);
  const t = dict.expenses.form;
  const router = useRouter();
  const toast = useToast();

  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("SERVICE");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [carId, setCarId] = useState("");
  const [supplier, setSupplier] = useState("");
  const [method, setMethod] = useState<(typeof METHODS)[number]>("CASH");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!description.trim() || !amount) {
      toast.error(t.required);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          description,
          amount: Number(amount),
          date: new Date(`${date}T12:00:00`).toISOString(),
          carId: carId || undefined,
          supplier,
          paymentMethod: method,
          notes,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.error ?? t.error);
        return;
      }
      toast.success(t.success);
      setDescription("");
      setAmount("");
      setSupplier("");
      setNotes("");
      router.refresh();
    } catch {
      toast.error(t.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-4">
      <h2 className="text-sm font-semibold text-admin-ink">{t.title}</h2>
      <p className="mt-1 text-[11px] leading-4 text-admin-muted-2">{t.subtitle}</p>

      <form onSubmit={submit} className="mt-3 space-y-3">
        <Field label={t.category} htmlFor="expense-category">
          <Select
            id="expense-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as (typeof CATEGORIES)[number])}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {dict.enums.expenseCategory[value]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t.description} htmlFor="expense-description">
          <Input
            id="expense-description"
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={300}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t.amount} htmlFor="expense-amount">
            <Input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              dir="ltr"
            />
          </Field>
          <Field label={t.date} htmlFor="expense-date">
            <Input
              id="expense-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
        </div>

        <Field label={t.car} htmlFor="expense-car">
          <Select id="expense-car" value={carId} onChange={(event) => setCarId(event.target.value)}>
            <option value="">{t.noCar}</option>
            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={t.supplier} htmlFor="expense-supplier">
            <Input
              id="expense-supplier"
              value={supplier}
              onChange={(event) => setSupplier(event.target.value)}
              maxLength={120}
            />
          </Field>
          <Field label={t.method} htmlFor="expense-method">
            <Select
              id="expense-method"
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
        </div>

        <Field label={t.notes} htmlFor="expense-notes">
          <Textarea
            id="expense-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Plus className="h-4 w-4" aria-hidden />
          )}
          {saving ? t.saving : t.submit}
        </Button>
      </form>
    </Card>
  );
}
