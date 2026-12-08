"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/admin/ui";
import { getDict, tApiError, tEnum, type Locale } from "@/i18n";

const PAYMENT_METHODS = ["CASH", "BANK_TRANSFER", "CARD", "CHECK", "OTHER"];
const SOURCES = ["WALK_IN", "PHONE", "ADMIN"];
const OPEN_STATUSES = ["CONFIRMED", "PENDING", "READY_FOR_PICKUP"];
const MIN_RENTAL_DAYS = 3;

type Car = {
  id: string;
  name: string;
  brand: string;
  model: string;
  plateNumber: string | null;
  dailyPrice1to6: number;
  dailyPrice7plus: number;
  status: string;
};

type Props = {
  lang: Locale;
  cars: Car[];
  /** Values carried over from the agenda when a free slot is booked. */
  initial?: Partial<FormValues>;
};

type FormValues = {
  carId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  pickupAt: string;
  returnAt: string;
  pickupLocation: string;
  returnLocation: string;
  dailyPrice: string;
  discount: string;
  deposit: string;
  extrasTotal: string;
  paymentAmount: string;
  paymentMethod: string;
  paymentReference: string;
  source: string;
  status: string;
  customerNotes: string;
  internalNotes: string;
};

/** Calendar-day difference between two ISO date strings (YYYY-MM-DD or datetime-local). */
function getRentalDays(pickupAt: string, returnAt: string): number {
  if (!pickupAt || !returnAt) return 0;
  const pickupDay = Date.UTC(
    Number(pickupAt.slice(0, 4)),
    Number(pickupAt.slice(5, 7)) - 1,
    Number(pickupAt.slice(8, 10))
  );
  const returnDay = Date.UTC(
    Number(returnAt.slice(0, 4)),
    Number(returnAt.slice(5, 7)) - 1,
    Number(returnAt.slice(8, 10))
  );
  const diff = Math.round((returnDay - pickupDay) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

/** Calculate pricing based on tiered rates (client-side mirror of server logic). */
function calculateBookingTotal(
  dailyPrice1to6: number,
  dailyPrice7plus: number,
  pickupAt: string,
  returnAt: string,
  discount: number,
  extrasTotal: number
): { days: number; applicableDailyPrice: number; total: number; meetsMinimum: boolean } {
  const days = getRentalDays(pickupAt, returnAt);
  if (days <= 0) return { days: 0, applicableDailyPrice: 0, total: 0, meetsMinimum: false };
  const applicableDailyPrice = days <= 6 ? dailyPrice1to6 : dailyPrice7plus;
  const baseTotal = applicableDailyPrice * days;
  const total = Math.max(0, baseTotal + extrasTotal - discount);
  return { days, applicableDailyPrice, total, meetsMinimum: days >= MIN_RENTAL_DAYS };
}

const labels = {
  fr: {
    title: "Nouvelle réservation directe (Agence)",
    subtitle: "Enregistrer une location directement à l'agence",
    vehicle: "Véhicule (physique)",
    selectVehicle: "Sélectionner un véhicule",
    plate: "Immatriculation",
    customer: "Informations client",
    customerName: "Nom et prénom *",
    customerPhone: "Téléphone *",
    customerEmail: "Email",
    rental: "Détails de location",
    pickupAt: "Date/heure de prise en charge *",
    returnAt: "Date/heure de retour prévue *",
    pickupLocation: "Lieu de prise en charge *",
    returnLocation: "Lieu de retour *",
    pricing: "Tarification & paiement",
    dailyPrice: "Prix journalier (€)",
    discount: "Remise (€)",
    deposit: "Caution (€)",
    extrasTotal: "Extras (€)",
    paymentAmount: "Montant encaissé",
    paymentMethod: "Mode de paiement",
    paymentReference: "Référence paiement",
    source: "Source",
    status: "Statut",
    notes: "Notes",
    customerNotes: "Notes client",
    internalNotes: "Notes internes",
    cancel: "Annuler",
    save: "Enregistrer la location",
    saving: "Enregistrement...",
    required: "Champs obligatoires",
  },
  en: {
    title: "New direct rental (Agency)",
    subtitle: "Register a rental directly at the agency",
    vehicle: "Vehicle (physical)",
    selectVehicle: "Select a vehicle",
    plate: "Registration plate",
    customer: "Customer information",
    customerName: "Full name *",
    customerPhone: "Phone *",
    customerEmail: "Email",
    rental: "Rental details",
    pickupAt: "Pickup date/time *",
    returnAt: "Return date/time *",
    pickupLocation: "Pickup location *",
    returnLocation: "Return location *",
    pricing: "Pricing & payment",
    dailyPrice: "Daily price (€)",
    discount: "Discount (€)",
    deposit: "Deposit (€)",
    extrasTotal: "Extras (€)",
    paymentAmount: "Amount received",
    paymentMethod: "Payment method",
    paymentReference: "Payment reference",
    source: "Source",
    status: "Status",
    notes: "Notes",
    customerNotes: "Customer notes",
    internalNotes: "Internal notes",
    cancel: "Cancel",
    save: "Save rental",
    saving: "Saving...",
    required: "Required fields",
  },
  ar: {
    title: "إيجار مباشر (الوكالة)",
    subtitle: "تسجيل إيجار مباشرة في الوكالة",
    vehicle: "المركبة (فعلي)",
    selectVehicle: "اختر مركبة",
    plate: "رقم اللوحة",
    customer: "معلومات العميل",
    customerName: "الاسم الكامل *",
    customerPhone: "الهاتف *",
    customerEmail: "البريد الإلكتروني",
    rental: "تفاصيل الإيجار",
    pickupAt: "تاريخ/وقت الاستلام *",
    returnAt: "تاريخ/وقت الإرجاع المتوقع *",
    pickupLocation: "مكان الاستلام *",
    returnLocation: "مكان الإرجاع *",
    pricing: "التسعير والدفع",
    dailyPrice: "السعر اليومي (€)",
    discount: "خصم (€)",
    deposit: "التأمين (€)",
    extrasTotal: "إضافات (€)",
    paymentAmount: "المبلغ المستلم",
    paymentMethod: "طريقة الدفع",
    paymentReference: "مرجع الدفع",
    source: "المصدر",
    status: "الحالة",
    notes: "ملاحظات",
    customerNotes: "ملاحظات العميل",
    internalNotes: "ملاحظات داخلية",
    cancel: "إلغاء",
    save: "حفظ الإيجار",
    saving: "جارٍ الحفظ...",
    required: "حقول إلزامية",
  },
};

const DEFAULT_FORM: FormValues = {
  carId: "",
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  pickupAt: "",
  returnAt: "",
  pickupLocation: "Nombre Cars — Agadir",
  returnLocation: "Nombre Cars — Agadir",
  dailyPrice: "",
  discount: "0",
  deposit: "0",
  extrasTotal: "0",
  paymentAmount: "",
  paymentMethod: "CASH",
  paymentReference: "",
  source: "WALK_IN",
  status: "CONFIRMED",
  customerNotes: "",
  internalNotes: "",
};

/** Keep every default that the prefilled slot did not actually provide. */
function withDefaults(initial?: Partial<FormValues>): FormValues {
  const merged: Record<string, string> = { ...DEFAULT_FORM };
  for (const [key, value] of Object.entries(initial ?? {})) {
    if (typeof value === "string" && value) merged[key] = value;
  }
  return merged as unknown as FormValues;
}

export default function BookingForm({ lang, cars, initial }: Props) {
  const router = useRouter();
  const dict = getDict(lang);
  const t = labels[lang];
  const tf = dict.admin.bookingForm;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormValues>(() => withDefaults(initial));

  const selectedCar = cars.find((c) => c.id === form.carId);
  const isRtl = lang === "ar";

  // Calculate pricing in real-time based on selected car and dates
  const pricing = useMemo(() => {
    if (!selectedCar || !form.pickupAt || !form.returnAt) {
      return { days: 0, applicableDailyPrice: 0, total: 0, meetsMinimum: false };
    }
    const discount = Number(form.discount || 0);
    const extrasTotal = Number(form.extrasTotal || 0);
    return calculateBookingTotal(
      selectedCar.dailyPrice1to6,
      selectedCar.dailyPrice7plus,
      form.pickupAt,
      form.returnAt,
      discount,
      extrasTotal
    );
  }, [selectedCar, form.pickupAt, form.returnAt, form.discount, form.extrasTotal]);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === "carId") {
      const car = cars.find((c) => c.id === value);
      if (car) {
        // Update dailyPrice to the applicable rate based on current dates
        const days = getRentalDays(form.pickupAt, form.returnAt);
        const applicablePrice = days <= 6 ? car.dailyPrice1to6 : car.dailyPrice7plus;
        setForm((prev) => ({ ...prev, carId: value, dailyPrice: String(applicablePrice) }));
      }
    }
    // When dates change, auto-update dailyPrice to the applicable rate.
    // The changed field carries its new value in `value`; the other keeps `form`'s.
    if ((field === "pickupAt" || field === "returnAt") && selectedCar) {
      const newPickup = field === "pickupAt" ? value : form.pickupAt;
      const newReturn = field === "returnAt" ? value : form.returnAt;
      const days = getRentalDays(newPickup, newReturn);
      const applicablePrice = days <= 6 ? selectedCar.dailyPrice1to6 : selectedCar.dailyPrice7plus;
      setForm((prev) => ({ ...prev, dailyPrice: String(applicablePrice) }));
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(tApiError(dict, data?.code, data));
        setLoading(false);
        return;
      }
      router.push(`/${lang}/admin/bookings`);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(dict.apiErrors.GENERIC_ERROR);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6" dir={isRtl ? "rtl" : "ltr"}>
      <div>
        <h1 className="text-2xl font-semibold text-admin-ink">{t.title}</h1>
        <p className="mt-1 text-sm text-admin-muted">{t.subtitle}</p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger-ink"
        >
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t.vehicle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label={t.selectVehicle} htmlFor="booking-car" className="sm:col-span-2">
            <Select id="booking-car" value={form.carId} onChange={(e) => update("carId", e.target.value)} required>
              <option value="">{t.selectVehicle}</option>
              {cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {car.brand} {car.model} - {car.name}
                </option>
              ))}
            </Select>
          </Field>
          {selectedCar && selectedCar.plateNumber && (
            <Field label={t.plate} htmlFor="booking-plate">
              <Input id="booking-plate" value={selectedCar.plateNumber} disabled />
            </Field>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.customer}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label={t.customerName} htmlFor="booking-customer-name">
            <Input id="booking-customer-name" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} required />
          </Field>
          <Field label={t.customerPhone} htmlFor="booking-customer-phone">
            <Input id="booking-customer-phone" type="tel" value={form.customerPhone} onChange={(e) => update("customerPhone", e.target.value)} required />
          </Field>
          <Field label={t.customerEmail} htmlFor="booking-customer-email" className="sm:col-span-2">
            <Input id="booking-customer-email" type="email" value={form.customerEmail} onChange={(e) => update("customerEmail", e.target.value)} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.rental}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label={t.pickupAt} htmlFor="booking-pickup-at">
            <Input id="booking-pickup-at" type="datetime-local" value={form.pickupAt} onChange={(e) => update("pickupAt", e.target.value)} required />
          </Field>
          <Field label={t.returnAt} htmlFor="booking-return-at">
            <Input id="booking-return-at" type="datetime-local" value={form.returnAt} onChange={(e) => update("returnAt", e.target.value)} required />
          </Field>
          <Field label={t.pickupLocation} htmlFor="booking-pickup-location">
            <Input id="booking-pickup-location" value={form.pickupLocation} onChange={(e) => update("pickupLocation", e.target.value)} required />
          </Field>
          <Field label={t.returnLocation} htmlFor="booking-return-location">
            <Input id="booking-return-location" value={form.returnLocation} onChange={(e) => update("returnLocation", e.target.value)} required />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.pricing}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Auto-calculated pricing summary */}
          {selectedCar && form.pickupAt && form.returnAt && pricing.days > 0 && (
            <div className="rounded-lg border border-admin-gold/30 bg-admin-gold/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-4 font-medium text-admin-ink">
                  <span>{tf.dailyPriceLabel}</span>
                  <span className="font-semibold">
                    {pricing.applicableDailyPrice.toFixed(2)} €
                    {pricing.days <= 6
                      ? ` (${tf.pricing1to6Label})`
                      : ` (${tf.pricing7plusLabel})`}
                  </span>
                </div>
                <div className="flex items-center gap-4 font-medium text-admin-ink">
                  <span>{tf.durationLabel}</span>
                  <span className="font-semibold">{pricing.days} {tf.daysLabel}</span>
                </div>
                <div className="flex items-center gap-2 font-semibold text-admin-gold-dark">
                  <span>{tf.totalLabel}</span>
                  <span>{pricing.total.toFixed(2)} €</span>
                </div>
                {!pricing.meetsMinimum && (
                  <span className="text-admin-danger-ink text-xs font-medium">
                    {tf.minDurationError?.replace("{min}", String(MIN_RENTAL_DAYS)) || `Minimum ${MIN_RENTAL_DAYS} ${tf.daysLabel}`}
                  </span>
                )}
              </div>
            </div>
          )}
          
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.dailyPrice} htmlFor="booking-daily-price">
              <Input id="booking-daily-price" type="number" min="0" step="0.01" value={form.dailyPrice} onChange={(e) => update("dailyPrice", e.target.value)} />
            </Field>
            <Field label={t.discount} htmlFor="booking-discount">
              <Input id="booking-discount" type="number" min="0" step="0.01" value={form.discount} onChange={(e) => update("discount", e.target.value)} />
            </Field>
            <Field label={t.deposit} htmlFor="booking-deposit">
              <Input id="booking-deposit" type="number" min="0" step="0.01" value={form.deposit} onChange={(e) => update("deposit", e.target.value)} />
            </Field>
            <Field label={t.extrasTotal} htmlFor="booking-extras">
              <Input id="booking-extras" type="number" min="0" step="0.01" value={form.extrasTotal} onChange={(e) => update("extrasTotal", e.target.value)} />
            </Field>
            <Field label={t.paymentAmount} htmlFor="booking-payment-amount">
              <Input id="booking-payment-amount" type="number" min="0" step="0.01" value={form.paymentAmount} onChange={(e) => update("paymentAmount", e.target.value)} />
            </Field>
            <Field label={t.paymentMethod} htmlFor="booking-payment-method">
              <Select id="booking-payment-method" value={form.paymentMethod} onChange={(e) => update("paymentMethod", e.target.value)}>
                {PAYMENT_METHODS.map((value) => (
                  <option key={value} value={value}>
                    {tEnum(dict, "paymentMethod", value)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.paymentReference} htmlFor="booking-payment-reference">
              <Input id="booking-payment-reference" maxLength={60} value={form.paymentReference} onChange={(e) => update("paymentReference", e.target.value)} />
            </Field>
            <Field label={t.source} htmlFor="booking-source">
              <Select id="booking-source" value={form.source} onChange={(e) => update("source", e.target.value)}>
                {SOURCES.map((value) => (
                  <option key={value} value={value}>
                    {tEnum(dict, "bookingSource", value)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.status} htmlFor="booking-status">
              <Select id="booking-status" value={form.status} onChange={(e) => update("status", e.target.value)}>
                {OPEN_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {tEnum(dict, "bookingStatus", value)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.notes}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Field label={t.customerNotes} htmlFor="booking-customer-notes">
            <Textarea id="booking-customer-notes" value={form.customerNotes} onChange={(e) => update("customerNotes", e.target.value)} />
          </Field>
          <Field label={t.internalNotes} htmlFor="booking-internal-notes">
            <Textarea id="booking-internal-notes" value={form.internalNotes} onChange={(e) => update("internalNotes", e.target.value)} />
          </Field>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={loading}>{loading ? t.saving : t.save}</Button>
        <Button type="button" variant="secondary" onClick={() => router.back()}>{t.cancel}</Button>
      </div>
    </form>
  );
}
