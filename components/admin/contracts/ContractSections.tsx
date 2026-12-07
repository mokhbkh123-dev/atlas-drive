"use client";

import DamageDiagram from "./DamageDiagram";
import { Button, Field, Input, Select, Textarea } from "@/components/admin/ui";
import type { Dictionary } from "@/i18n";

/** The agreement fields shared by the detail-page editor and the creation form. */
export type ContractFields = {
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

type EditorStrings = Dictionary["contracts"]["detail"]["editor"];

type SectionProps = {
  t: EditorStrings;
  values: ContractFields;
  set: (key: keyof ContractFields, value: ContractFields[keyof ContractFields]) => void;
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5 first:mt-0">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-admin-muted-2">{title}</h3>
      {children}
    </section>
  );
}

export function TenantSection({ t, values, set }: SectionProps) {
  return (
    <Section title={t.customer}>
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
    </Section>
  );
}

export function SecondDriverSection({ t, values, set }: SectionProps) {
  return (
    <Section title={t.driver2}>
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
    </Section>
  );
}

export function VehicleSection({ t, values, set }: SectionProps) {
  const equipmentLabels: { key: string; label: string }[] = [
    { key: "RADIO", label: t.equipmentRadio },
    { key: "GPS", label: "GPS" },
    { key: "MP3", label: "MP3" },
    { key: "SPARE", label: t.equipmentSpare },
  ];

  const toggleEquipment = (key: string) => {
    set(
      "equipment",
      values.equipment.includes(key)
        ? values.equipment.filter((item) => item !== key)
        : [...values.equipment, key]
    );
  };

  return (
    <Section title={t.vehicle}>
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
                  className="h-4 w-4 rounded border-admin-border-strong accent-admin-gold-ink"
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
                className="h-4 w-4 rounded border-admin-border-strong accent-admin-gold-ink"
              />
              {t.insuranceAllRisk}
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-admin-ink">
              <input
                type="checkbox"
                checked={values.insurancePassengers}
                onChange={(e) => set("insurancePassengers", e.target.checked)}
                className="h-4 w-4 rounded border-admin-border-strong accent-admin-gold-ink"
              />
              {t.insurancePassengers}
            </label>
          </div>
          <p className="mt-1 text-[11px] leading-4 text-admin-muted-2">{t.insuranceHint}</p>
        </div>
      </div>
    </Section>
  );
}

export function DamagesSection({ t, values, set }: SectionProps) {
  return (
    <Section title={t.damages}>
      <p className="mt-1 text-xs text-admin-muted">{t.damagesHint}</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-[280px_1fr]">
        <DamageDiagram
          label={t.damages}
          countLabel={t.damagesCount.replace("{count}", String(values.damages.length))}
          clearLabel={t.clearDamages}
          damages={values.damages}
          onChange={(points) => set("damages", points)}
        />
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
    </Section>
  );
}

export function PaymentSection({ t, values, set }: SectionProps) {
  return (
    <Section title={t.payment}>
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
    </Section>
  );
}
