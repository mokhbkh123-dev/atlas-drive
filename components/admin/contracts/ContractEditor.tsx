"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";

import {
  DamagesSection,
  PaymentSection,
  SecondDriverSection,
  TenantSection,
  VehicleSection,
  type ContractFields,
} from "./ContractSections";
import { Button, Card, useToast } from "@/components/admin/ui";
import { getDict, tApiError, type Locale } from "@/i18n";

export type ContractEditorData = ContractFields & { id: string };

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

  const dirty =
    JSON.stringify(values) !== JSON.stringify(baseline);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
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

        <TenantSection t={t} values={values} set={set} />
        <SecondDriverSection t={t} values={values} set={set} />
        <VehicleSection t={t} values={values} set={set} />
        <DamagesSection t={t} values={values} set={set} />
        <PaymentSection t={t} values={values} set={set} />

        {error ? (
          <p role="alert" className="mt-3 rounded-md bg-admin-danger/10 px-3 py-2 text-xs text-admin-danger-ink">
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
