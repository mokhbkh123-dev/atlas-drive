"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

import { Button, Card, Field, Input, Select, Textarea, useToast } from "@/components/admin/ui";
import { getDict, tApiError, type Locale } from "@/i18n";

export type ContractEditorData = {
  id: string;
  customerFirstName: string;
  customerLastName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  customerBirthDate: string;
  customerCin: string;
  customerCinIssuedAt: string;
  customerLicense: string;
  customerLicenseAt: string;
  secondDriverName: string;
  secondDriverLicense: string;
  secondDriverLicenseAt: string;
  secondDriverLicensePlace: string;
  carPlate: string;
  carCategory: string;
  carFuel: string;
  fuelLevel: string;
  equipment: string[];
  kmStart: string;
  kmReturn: string;
  observations: string;
  damages: { x: number; y: number }[];
  insuranceAllRisk: boolean;
  insurancePassengers: boolean;
  deposit: string;
  checkNumber: string;
  paymentNote: string;
};

const EQUIPMENT_KEYS = ["RADIO", "GPS", "MP3", "SPARE"] as const;

type Values = Omit<ContractEditorData, "id">;

function initialValues(data: ContractEditorData): Values {
  const { id: _id, ...rest } = data;
  return rest;
}

export default function ContractEditor({ lang, data }: { lang: Locale; data: ContractEditorData }) {
  const dict = getDict(lang);
  const t = dict.contracts.detail.editor;
  const router = useRouter();
  const toast = useToast();

  const [baseline, setBaseline] = useState<Values>(() => initialValues(data));
  const [values, setValues] = useState<Values>(() => initialValues(data));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const diagramRef = useRef<SVGSVGElement>(null);

  const dirty =
    JSON.stringify(values) !== JSON.stringify(baseline);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const toggleEquipment = (key: string) => {
    set(
      "equipment",
      values.equipment.includes(key)
        ? values.equipment.filter((item) => item !== key)
        : [...values.equipment, key]
    );
  };

  const addDamage = (event: React.MouseEvent<SVGSVGElement>) => {
    const svg = diagramRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    // The markers must stay on the drawn body, not in the viewBox margins.
    const body = { x0: 22 / 280, x1: 258 / 280, y0: 6 / 130, y1: 124 / 130 };
    const ratioX = (x - body.x0) / (body.x1 - body.x0);
    const ratioY = (y - body.y0) / (body.y1 - body.y0);
    if (ratioX < 0 || ratioX > 1 || ratioY < 0 || ratioY > 1) return;
    if (values.damages.length >= 40) return;
    set("damages", [
      ...values.damages,
      { x: Math.round(ratioX * 1000) / 1000, y: Math.round(ratioY * 1000) / 1000 },
    ]);
  };

  const removeDamage = (index: number) => {
    set(
      "damages",
      values.damages.filter((_, position) => position !== index)
    );
  };

  const submit = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setError("");
    try {
      const changes: Record<string, unknown> = {};
      for (const key of Object.keys(values) as (keyof Values)[]) {
        if (JSON.stringify(values[key]) === JSON.stringify(baseline[key])) continue;
        changes[key] = values[key];
      }
      const res = await fetch(`/api/admin/contracts/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const payload = await res.json().catch(() => null);
      if (res.ok) {
        setBaseline(values);
        toast.success(t.saved);
        router.refresh();
      } else {
        setError(tApiError(dict, payload?.code, payload));
      }
    } catch (err) {
      console.error(err);
      setError(dict.apiErrors.GENERIC_ERROR);
    } finally {
      setSaving(false);
    }
  };

  const equipmentLabels: { key: string; label: string }[] = [
    { key: "RADIO", label: t.equipmentRadio },
    { key: "GPS", label: "GPS" },
    { key: "MP3", label: "MP3" },
    { key: "SPARE", label: t.equipmentSpare },
  ];

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
      className="space-y-4"
    >
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-admin-ink">{t.title}</h2>
            <p className="mt-1 text-xs leading-5 text-admin-muted">{t.hint}</p>
          </div>
          <Button type="submit" size="sm" disabled={saving || !dirty}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
            {saving ? t.saving : t.save}
          </Button>
        </div>

        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.customer}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label={t.lastName} htmlFor="ed-last-name">
            <Input id="ed-last-name" value={values.customerLastName} onChange={(e) => set("customerLastName", e.target.value)} maxLength={80} />
          </Field>
          <Field label={t.firstName} htmlFor="ed-first-name">
            <Input id="ed-first-name" value={values.customerFirstName} onChange={(e) => set("customerFirstName", e.target.value)} maxLength={60} />
          </Field>
          <Field label={t.phone} htmlFor="ed-phone">
            <Input id="ed-phone" lang="fr" dir="ltr" value={values.customerPhone} onChange={(e) => set("customerPhone", e.target.value)} maxLength={32} />
          </Field>
          <Field label={t.email} htmlFor="ed-email">
            <Input id="ed-email" type="email" dir="ltr" value={values.customerEmail} onChange={(e) => set("customerEmail", e.target.value)} maxLength={160} />
          </Field>
          <Field label={t.address} htmlFor="ed-address">
            <Input id="ed-address" value={values.customerAddress} onChange={(e) => set("customerAddress", e.target.value)} maxLength={240} />
          </Field>
          <Field label={t.birthDate} htmlFor="ed-birth">
            <Input id="ed-birth" type="date" dir="ltr" value={values.customerBirthDate} onChange={(e) => set("customerBirthDate", e.target.value)} />
          </Field>
          <Field label={t.cin} htmlFor="ed-cin">
            <Input id="ed-cin" dir="ltr" value={values.customerCin} onChange={(e) => set("customerCin", e.target.value)} maxLength={64} />
          </Field>
          <Field label={t.cinIssuedAt} htmlFor="ed-cin-issued">
            <Input id="ed-cin-issued" type="date" dir="ltr" value={values.customerCinIssuedAt} onChange={(e) => set("customerCinIssuedAt", e.target.value)} />
          </Field>
          <Field label={t.license} htmlFor="ed-license">
            <Input id="ed-license" dir="ltr" value={values.customerLicense} onChange={(e) => set("customerLicense", e.target.value)} maxLength={64} />
          </Field>
          <Field label={t.licenseIssuedAt} htmlFor="ed-license-issued">
            <Input id="ed-license-issued" type="date" dir="ltr" value={values.customerLicenseAt} onChange={(e) => set("customerLicenseAt", e.target.value)} />
          </Field>
        </div>

        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.driver2}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t.driver2Name} htmlFor="ed-d2-name">
            <Input id="ed-d2-name" value={values.secondDriverName} onChange={(e) => set("secondDriverName", e.target.value)} maxLength={120} />
          </Field>
          <Field label={t.driver2License} htmlFor="ed-d2-license">
            <Input id="ed-d2-license" dir="ltr" value={values.secondDriverLicense} onChange={(e) => set("secondDriverLicense", e.target.value)} maxLength={64} />
          </Field>
          <Field label={t.driver2LicenseAt} htmlFor="ed-d2-at">
            <Input id="ed-d2-at" type="date" dir="ltr" value={values.secondDriverLicenseAt} onChange={(e) => set("secondDriverLicenseAt", e.target.value)} />
          </Field>
          <Field label={t.driver2LicensePlace} htmlFor="ed-d2-place">
            <Input id="ed-d2-place" value={values.secondDriverLicensePlace} onChange={(e) => set("secondDriverLicensePlace", e.target.value)} maxLength={120} />
          </Field>
        </div>

        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.vehicle}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={t.plate} htmlFor="ed-plate">
            <Input id="ed-plate" dir="ltr" value={values.carPlate} onChange={(e) => set("carPlate", e.target.value)} maxLength={32} />
          </Field>
          <Field label={t.category} htmlFor="ed-category">
            <Input id="ed-category" value={values.carCategory} onChange={(e) => set("carCategory", e.target.value)} maxLength={64} />
          </Field>
          <Field label={t.fuel} htmlFor="ed-fuel">
            <Input id="ed-fuel" value={values.carFuel} onChange={(e) => set("carFuel", e.target.value)} maxLength={32} />
          </Field>
          <Field label={t.fuelLevel} htmlFor="ed-fuel-level">
            <Select id="ed-fuel-level" value={values.fuelLevel} onChange={(e) => set("fuelLevel", e.target.value)}>
              <option value="">{t.fuelUnknown}</option>
              <option value="0">0</option>
              <option value="1/2">1/2</option>
              <option value="1">1</option>
            </Select>
          </Field>
          <Field label={t.kmStart} htmlFor="ed-km-start">
            <Input id="ed-km-start" type="number" min={0} dir="ltr" value={values.kmStart} onChange={(e) => set("kmStart", e.target.value)} />
          </Field>
          <Field label={t.kmReturn} htmlFor="ed-km-return">
            <Input id="ed-km-return" type="number" min={0} dir="ltr" value={values.kmReturn} onChange={(e) => set("kmReturn", e.target.value)} />
          </Field>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-[13px] font-medium text-admin-ink">{t.equipment}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {equipmentLabels.map((item) => (
                <label key={item.key} className="inline-flex items-center gap-2 text-xs text-admin-ink">
                  <input
                    type="checkbox"
                    checked={values.equipment.includes(item.key)}
                    onChange={() => toggleEquipment(item.key)}
                    className="h-4 w-4 rounded border-admin-line accent-admin-gold"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[13px] font-medium text-admin-ink">{t.insurance}</p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              <label className="inline-flex items-center gap-2 text-xs text-admin-ink">
                <input
                  type="checkbox"
                  checked={values.insuranceAllRisk}
                  onChange={(e) => set("insuranceAllRisk", e.target.checked)}
                  className="h-4 w-4 rounded border-admin-line accent-admin-gold"
                />
                {t.insuranceAllRisk}
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-admin-ink">
                <input
                  type="checkbox"
                  checked={values.insurancePassengers}
                  onChange={(e) => set("insurancePassengers", e.target.checked)}
                  className="h-4 w-4 rounded border-admin-line accent-admin-gold"
                />
                {t.insurancePassengers}
              </label>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-admin-muted-2">{t.insuranceHint}</p>
          </div>
        </div>

        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.damages}
        </h3>
        <p className="mt-1 text-xs text-admin-muted">{t.damagesHint}</p>
        <div className="mt-3 grid gap-4 lg:grid-cols-[280px_1fr]">
          <div>
            <svg
              ref={diagramRef}
              viewBox="0 0 280 130"
              onClick={addDamage}
              role="img"
              aria-label={t.damages}
              className="w-full cursor-crosshair rounded-lg border border-admin-line bg-admin-surface"
            >
              <rect x={22} y={6} width={236} height={118} rx={14} fill="none" stroke="currentColor" strokeWidth={1.4} className="text-admin-ink" />
              <path d="M34 18 Q140 11 246 18" fill="none" stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
              <path d="M34 112 Q140 119 246 112" fill="none" stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
              <line x1={34} y1={59} x2={246} y2={59} stroke="currentColor" strokeWidth={1} className="text-admin-muted-2" />
              {values.damages.map((point, index) => {
                const cx = 22 + point.x * 236;
                const cy = 6 + point.y * 118;
                return (
                  <g
                    key={`${point.x}-${point.y}-${index}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      removeDamage(index);
                    }}
                    className="cursor-pointer"
                  >
                    <circle cx={cx} cy={cy} r={5} fill="none" stroke="#a3231c" strokeWidth={1.4} />
                    <path d={`M${cx - 2.4} ${cy - 2.4} L${cx + 2.4} ${cy + 2.4} M${cx + 2.4} ${cy - 2.4} L${cx - 2.4} ${cy + 2.4}`} stroke="#a3231c" strokeWidth={1.4} />
                  </g>
                );
              })}
            </svg>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[11px] text-admin-muted-2">{t.damagesCount.replace("{count}", String(values.damages.length))}</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={values.damages.length === 0}
                onClick={() => set("damages", [])}
              >
                {t.clearDamages}
              </Button>
            </div>
          </div>
          <Field label={t.observations} htmlFor="ed-observations">
            <Textarea
              id="ed-observations"
              rows={6}
              value={values.observations}
              onChange={(e) => set("observations", e.target.value)}
              maxLength={2000}
              placeholder={t.observationsHint}
            />
          </Field>
        </div>

        <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
          {t.payment}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label={t.depositAmount} htmlFor="ed-deposit">
            <Input id="ed-deposit" type="number" min={0} step="0.01" dir="ltr" value={values.deposit} onChange={(e) => set("deposit", e.target.value)} />
          </Field>
          <Field label={t.checkNumber} htmlFor="ed-check">
            <Input id="ed-check" dir="ltr" value={values.checkNumber} onChange={(e) => set("checkNumber", e.target.value)} maxLength={64} />
          </Field>
          <Field label={t.paymentNote} htmlFor="ed-payment-note">
            <Input id="ed-payment-note" value={values.paymentNote} onChange={(e) => set("paymentNote", e.target.value)} maxLength={500} />
          </Field>
        </div>
        <p className="mt-2 text-[11px] leading-4 text-admin-muted-2">{t.paymentHint}</p>

        {error ? (
          <p role="alert" className="mt-3 rounded-md bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" disabled={saving || !dirty}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
            {saving ? t.saving : t.save}
          </Button>
          {!dirty ? <span className="text-[11px] text-admin-muted-2">{t.noChanges}</span> : null}
        </div>
      </Card>
    </form>
  );
}
