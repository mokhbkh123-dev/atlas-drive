"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Link as LinkIcon,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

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
  cn,
  useToast,
} from "@/components/admin/ui";
import { getDict, tEnum, type Locale } from "@/i18n";

import {
  CAR_CATEGORIES,
  CAR_FUELS,
  CAR_OPERATIONAL_STATUSES,
  CAR_STATUSES,
  CAR_TRANSMISSIONS,
} from "./car-schema";
import { fleetError, isSafeImageUrl } from "./helpers";
import type {
  CarFormCar,
  CarFormImage,
  FleetLocationOption,
} from "./types";

// Mirrors lib/uploads.ts. The server is the authority; these only give the
// admin an immediate message instead of a round-trip failure.
const MAX_IMAGES = 20;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type FormValues = {
  brand: string;
  model: string;
  name: string;
  year: string;
  category: string;
  transmission: string;
  fuelType: string;
  seats: string;
  doors: string;
  plateNumber: string;
  vin: string;
  internalCode: string;
  internalNotes: string;
  operationalStatus: string;
  registrationDate: string;
  insuranceExpiryAt: string;
  technicalInspectionAt: string;
  airConditioning: boolean;
  mileage: string;
  dailyPrice: string;
  weeklyPrice: string;
  monthlyPrice: string;
  deposit: string;
  description: string;
  status: string;
  locationId: string;
  dailyPrice1to6: string;
  dailyPrice7plus: string;
  hasInsurance: boolean;
  isExcellentCondition: boolean;
  hasBabySeat: boolean;
  hasSecondDriver: boolean;
  hasRoofBars: boolean;
};

function initialValues(car?: CarFormCar): FormValues {
  return {
    brand: car?.brand ?? "",
    model: car?.model ?? "",
    name: car?.name ?? "",
    year: car?.year != null ? String(car.year) : "",
    category: car?.category ?? "",
    transmission: car?.transmission ?? "",
    fuelType: car?.fuelType ?? "",
    seats: car?.seats != null ? String(car.seats) : "",
    doors: car?.doors != null ? String(car.doors) : "",
    plateNumber: car?.plateNumber ?? "",
    vin: car?.vin ?? "",
    internalCode: car?.internalCode ?? "",
    internalNotes: car?.internalNotes ?? "",
    operationalStatus: car?.operationalStatus ?? "AVAILABLE",
    registrationDate: car?.registrationDate ?? "",
    insuranceExpiryAt: car?.insuranceExpiryAt ?? "",
    technicalInspectionAt: car?.technicalInspectionAt ?? "",
    airConditioning: car?.airConditioning ?? false,
    mileage: car?.mileage != null ? String(car.mileage) : "",
    dailyPrice: car ? String(car.dailyPrice) : "",
    weeklyPrice: car?.weeklyPrice != null ? String(car.weeklyPrice) : "",
    monthlyPrice: car?.monthlyPrice != null ? String(car.monthlyPrice) : "",
    deposit: car ? String(car.deposit) : "",
    description: car?.description ?? "",
    status: car?.status ?? "DRAFT",
    locationId: car?.locationId ?? "",
    dailyPrice1to6: car?.dailyPrice1to6 != null ? String(car.dailyPrice1to6) : "",
    dailyPrice7plus: car?.dailyPrice7plus != null ? String(car.dailyPrice7plus) : "",
    hasInsurance: car?.hasInsurance ?? false,
    isExcellentCondition: car?.isExcellentCondition ?? false,
    hasBabySeat: car?.hasBabySeat ?? false,
    hasSecondDriver: car?.hasSecondDriver ?? false,
    hasRoofBars: car?.hasRoofBars ?? false,
  };
}

function TextField({
  id,
  label,
  error,
  className,
  ...props
}: {
  id: string;
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} htmlFor={id} error={error}>
      <Input id={id} className={className} {...props} />
    </Field>
  );
}

function ImagePreview({ src, alt }: { src: string; alt: string }) {
  // Keyed by URL, so a new image is never stuck on the previous one's error.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  if (!src || brokenSrc === src) {
    return (
      <span className="flex h-full w-full items-center justify-center text-admin-muted">
        <ImageIcon className="h-5 w-5" aria-hidden />
      </span>
    );
  }

  return (
    // Uploaded files are same-origin /uploads/...; remote URLs are admin-provided,
    // exactly like the public gallery which also uses <img>.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      onError={() => setBrokenSrc(src)}
    />
  );
}

export default function CarForm({
  lang,
  car,
}: {
  lang: Locale;
  car?: CarFormCar;
}) {
  const router = useRouter();
  const toast = useToast();
  const dict = getDict(lang);
  const t = dict.fleet.form;
  const v = t.validation;
  const isEdit = Boolean(car);

  const [values, setValues] = useState<FormValues>(() => initialValues(car));
  const [features, setFeatures] = useState<string[]>(() => car?.features ?? []);
  const [images, setImages] = useState<CarFormImage[]>(() =>
    (car?.images ?? []).map((image) => ({
      url: image.url,
      alt: image.alt,
      isCover: image.isCover,
    }))
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageErrors, setImageErrors] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [locations, setLocations] = useState<FleetLocationOption[] | null>(
    null
  );
  const [locationsFailed, setLocationsFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadLocations() {
      try {
        const response = await fetch("/api/admin/locations");
        if (!response.ok) throw new Error("request failed");
        const data = (await response.json()) as {
          locations?: FleetLocationOption[];
        };
        if (active) setLocations(data.locations ?? []);
      } catch {
        if (active) {
          setLocations([]);
          setLocationsFailed(true);
        }
      }
    }
    void loadLocations();
    return () => {
      active = false;
    };
  }, []);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  
  // New fields
  function updateDailyPrice1to6(key: "dailyPrice1to6", value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  
  function updateDailyPrice7plus(key: "dailyPrice7plus", value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  
  function updateWeeklyPrice(key: "weeklyPrice", value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  
  function updateMonthlyPrice(key: "monthlyPrice", value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  
  function updateDeposit(key: "deposit", value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function updateImage(index: number, patch: Partial<CarFormImage>) {
    setImages((previous) =>
      previous.map((image, i) => (i === index ? { ...image, ...patch } : image))
    );
    setImageErrors((previous) => {
      if (!previous[index]) return previous;
      const next = { ...previous };
      delete next[index];
      return next;
    });
  }

  /** Exactly one cover, and the first image becomes the cover by default. */
  function setCover(index: number) {
    setImages((previous) =>
      previous.map((image, i) => ({ ...image, isCover: i === index }))
    );
  }

  function appendImage(image: CarFormImage) {
    setImages((previous) => {
      const next = [...previous, image];
      if (!next.some((item) => item.isCover) && next.length > 0) {
        next[0] = { ...next[0], isCover: true };
      }
      return next;
    });
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((previous) => {
      const target = index + direction;
      if (target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      const current = next[index];
      next[index] = next[target];
      next[target] = current;
      return next;
    });
    setImageErrors({});
  }

  function removeImage(index: number) {
    setImages((previous) => {
      const next = previous.filter((_, i) => i !== index);
      // Losing the cover must not leave the gallery without one.
      if (next.length > 0 && !next.some((image) => image.isCover)) {
        next[0] = { ...next[0], isCover: true };
      }
      return next;
    });
    setImageErrors({});
  }

  function updateFeature(index: number, value: string) {
    setFeatures((previous) =>
      previous.map((feature, i) => (i === index ? value : feature))
    );
  }

  function rejectFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) return v.fileType;
    if (file.size > MAX_BYTES) return v.fileTooLarge;
    return null;
  }

  async function uploadFiles(files: File[]) {
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      toast.error(v.maxImages);
      return;
    }
    const accepted = files.slice(0, room);
    if (files.length > room) toast.error(v.maxImages);

    for (const file of accepted) {
      const problem = rejectFile(file);
      if (problem) {
        toast.error(`${file.name}: ${problem}`);
        continue;
      }
      const body = new FormData();
      body.append("file", file);
      body.append("kind", "car");

      setUploading((previous) => previous + 1);
      try {
        const response = await fetch("/api/admin/uploads", {
          method: "POST",
          body,
        });
        const data = (await response.json().catch(() => ({}))) as {
          url?: string;
          code?: string;
          error?: string;
        };
        if (!response.ok || !data.url) {
          toast.error(fleetError(dict, data.code, data.error) || t.uploadFailed);
          continue;
        }
        appendImage({ url: data.url, alt: file.name, isCover: false });
      } catch {
        toast.error(t.uploadFailed);
      } finally {
        setUploading((previous) => Math.max(0, previous - 1));
      }
    }
  }

  function cancel() {
    router.push(car ? `/${lang}/admin/cars/${car.id}` : `/${lang}/admin/cars`);
  }

  function validate(): {
    valid: boolean;
    cleanedImages: CarFormImage[];
  } {
    const next: Record<string, string> = {};

    if (!values.brand.trim()) next.brand = v.required;
    if (!values.model.trim()) next.model = v.required;
    if (!values.name.trim()) next.name = v.required;
    if (!values.category) next.category = v.required;
    if (!values.transmission) next.transmission = v.required;
    if (!values.fuelType) next.fuelType = v.required;

    const year = values.year.trim();
    if (year) {
      const parsed = Number(year);
      if (!Number.isInteger(parsed) || parsed < 1950 || parsed > 2100) {
        next.year = v.year;
      }
    }

    const integerAtLeastOne = (key: "seats" | "doors") => {
      const value = values[key].trim();
      if (!value) {
        next[key] = v.required;
        return;
      }
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed < 1) {
        next[key] = v.positiveInteger;
      }
    };
    integerAtLeastOne("seats");
    integerAtLeastOne("doors");

    const nonNegative = (
      key:
        | "dailyPrice"
        | "weeklyPrice"
        | "monthlyPrice"
        | "deposit"
        | "dailyPrice1to6"
        | "dailyPrice7plus",
      required = false
    ) => {
      const value = values[key].trim();
      if (!value) {
        if (required) next[key] = v.required;
        return;
      }
      const parsed = Number(value);
      if (!Number.isFinite(parsed) || parsed < 0) {
        next[key] = v.nonNegative;
      }
    };
    nonNegative("dailyPrice", true);
    nonNegative("weeklyPrice");
    nonNegative("monthlyPrice");
    nonNegative("deposit");
    nonNegative("dailyPrice1to6");
    nonNegative("dailyPrice7plus");

    const mileage = values.mileage.trim();
    if (mileage) {
      const parsed = Number(mileage);
      if (!Number.isInteger(parsed) || parsed < 0) {
        next.mileage = v.integer;
      }
    }

    const nextImageErrors: Record<number, string> = {};
    const cleanedImages: CarFormImage[] = [];
    images.forEach((image, index) => {
      const url = image.url.trim();
      const alt = image.alt.trim();
      if (!url) {
        if (alt) nextImageErrors[index] = v.imageUrlRequired;
        return;
      }
      if (!isSafeImageUrl(url)) {
        nextImageErrors[index] = v.url;
        return;
      }
      cleanedImages.push({ url, alt, isCover: image.isCover });
    });

    setErrors(next);
    setImageErrors(nextImageErrors);

    return {
      valid:
        Object.keys(next).length === 0 &&
        Object.keys(nextImageErrors).length === 0,
      cleanedImages,
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const { valid, cleanedImages } = validate();
    if (!valid) {
      setFormError(v.generic);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        brand: values.brand.trim(),
        model: values.model.trim(),
        name: values.name.trim(),
        year: values.year.trim() ? Number(values.year) : null,
        category: values.category,
        transmission: values.transmission,
        fuelType: values.fuelType,
        seats: Number(values.seats),
        doors: Number(values.doors),
        plateNumber: values.plateNumber.trim() || null,
        vin: values.vin.trim() || null,
        internalCode: values.internalCode.trim() || null,
        internalNotes: values.internalNotes.trim() || null,
        operationalStatus: values.operationalStatus,
        registrationDate: values.registrationDate || null,
        insuranceExpiryAt: values.insuranceExpiryAt || null,
        technicalInspectionAt: values.technicalInspectionAt || null,
        airConditioning: values.airConditioning,
        mileage: values.mileage.trim() ? Number(values.mileage) : null,
        dailyPrice: Number(values.dailyPrice),
        weeklyPrice: values.weeklyPrice.trim()
          ? Number(values.weeklyPrice)
          : null,
        monthlyPrice: values.monthlyPrice.trim()
          ? Number(values.monthlyPrice)
          : null,
        deposit: values.deposit.trim() ? Number(values.deposit) : 0,
        description: values.description.trim() || null,
        features: features.map((feature) => feature.trim()).filter(Boolean),
        locationId: values.locationId || null,
        status: values.status,
        dailyPrice1to6: values.dailyPrice1to6.trim()
          ? Number(values.dailyPrice1to6)
          : null,
        dailyPrice7plus: values.dailyPrice7plus.trim()
          ? Number(values.dailyPrice7plus)
          : null,
        hasInsurance: values.hasInsurance,
        isExcellentCondition: values.isExcellentCondition,
        hasBabySeat: values.hasBabySeat,
        hasSecondDriver: values.hasSecondDriver,
        hasRoofBars: values.hasRoofBars,
        images: cleanedImages.map((image) => ({
          url: image.url,
          alt: image.alt || null,
          isCover: image.isCover,
        })),
      };

      const response = await fetch(
        car ? `/api/admin/cars/${car.id}` : "/api/admin/cars",
        {
          method: car ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          code?: string;
        };
        const message = fleetError(dict, data.code, data.error);
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success(isEdit ? t.success.updated : t.success.created);
      router.push(`/${lang}/admin/cars`);
      router.refresh();
    } catch {
      const message = fleetError(dict, "SERVER_ERROR");
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const statusOptions = CAR_STATUSES.filter(
    (value) => value !== "ARCHIVED" || car?.status === "ARCHIVED"
  );

  const locationMissing =
    car?.locationId &&
    car.locationName &&
    !(locations ?? []).some((location) => location.id === car.locationId);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger-ink"
        >
          {formError}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.identity}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.identityHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField
            id="car-brand"
            label={`${t.fields.brand} *`}
            error={errors.brand}
            value={values.brand}
            onChange={(event) => update("brand", event.target.value)}
            placeholder={t.placeholders.brand}
            maxLength={120}
            autoComplete="off"
          />
          <TextField
            id="car-model"
            label={`${t.fields.model} *`}
            error={errors.model}
            value={values.model}
            onChange={(event) => update("model", event.target.value)}
            placeholder={t.placeholders.model}
            maxLength={120}
            autoComplete="off"
          />
          <TextField
            id="car-name"
            label={`${t.fields.name} *`}
            error={errors.name}
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder={t.placeholders.name}
            maxLength={200}
            autoComplete="off"
          />
          <TextField
            id="car-year"
            label={t.fields.year}
            error={errors.year}
            type="number"
            min={1950}
            max={2100}
            step={1}
            value={values.year}
            onChange={(event) => update("year", event.target.value)}
            placeholder="2024"
            inputMode="numeric"
          />
          <Field
            label={`${t.fields.category} *`}
            htmlFor="car-category"
            error={errors.category}
          >
            <Select
              id="car-category"
              value={values.category}
              onChange={(event) => update("category", event.target.value)}
            >
              <option value="">{t.placeholders.select}</option>
              {CAR_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {tEnum(dict, "category", value)}
                </option>
              ))}
            </Select>
          </Field>
          <TextField
            id="car-plate"
            label={t.fields.plateNumber}
            value={values.plateNumber}
            onChange={(event) => update("plateNumber", event.target.value)}
            placeholder={t.placeholders.plateNumber}
            maxLength={32}
            autoComplete="off"
          />
          <TextField
            id="car-vin"
            label={t.fields.vin}
            value={values.vin}
            onChange={(event) => update("vin", event.target.value)}
            placeholder={t.placeholders.vin}
            maxLength={64}
            autoComplete="off"
          />
          <TextField
            id="car-internal-code"
            label={t.fields.internalCode}
            error={errors.internalCode}
            value={values.internalCode}
            onChange={(event) => update("internalCode", event.target.value)}
            placeholder="AD-042"
            maxLength={32}
            autoComplete="off"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.specs}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.specsHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field
            label={`${t.fields.transmission} *`}
            htmlFor="car-transmission"
            error={errors.transmission}
          >
            <Select
              id="car-transmission"
              value={values.transmission}
              onChange={(event) => update("transmission", event.target.value)}
            >
              <option value="">{t.placeholders.select}</option>
              {CAR_TRANSMISSIONS.map((value) => (
                <option key={value} value={value}>
                  {tEnum(dict, "transmission", value)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={`${t.fields.fuelType} *`}
            htmlFor="car-fuel"
            error={errors.fuelType}
          >
            <Select
              id="car-fuel"
              value={values.fuelType}
              onChange={(event) => update("fuelType", event.target.value)}
            >
              <option value="">{t.placeholders.select}</option>
              {CAR_FUELS.map((value) => (
                <option key={value} value={value}>
                  {tEnum(dict, "fuel", value)}
                </option>
              ))}
            </Select>
          </Field>
          <TextField
            id="car-seats"
            label={`${t.fields.seats} *`}
            error={errors.seats}
            type="number"
            min={1}
            step={1}
            value={values.seats}
            onChange={(event) => update("seats", event.target.value)}
            placeholder="5"
            inputMode="numeric"
          />
          <TextField
            id="car-doors"
            label={`${t.fields.doors} *`}
            error={errors.doors}
            type="number"
            min={1}
            step={1}
            value={values.doors}
            onChange={(event) => update("doors", event.target.value)}
            placeholder="5"
            inputMode="numeric"
          />
          <TextField
            id="car-mileage"
            label={t.fields.mileage}
            error={errors.mileage}
            type="number"
            min={0}
            step={1}
            value={values.mileage}
            onChange={(event) => update("mileage", event.target.value)}
            placeholder="0"
            inputMode="numeric"
          />
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.airConditioning}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.airConditioning}
                aria-label={t.fields.airConditioning}
                onClick={() =>
                  update("airConditioning", !values.airConditioning)
                }
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.airConditioning ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.airConditioning ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.airConditioning
                  ? t.airConditioningOn
                  : t.airConditioningOff}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.documents}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.documentsHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField
            id="car-registration-date"
            label={t.fields.registrationDate}
            type="date"
            value={values.registrationDate}
            onChange={(event) => update("registrationDate", event.target.value)}
          />
          <TextField
            id="car-insurance-expiry"
            label={t.fields.insuranceExpiryAt}
            type="date"
            value={values.insuranceExpiryAt}
            onChange={(event) => update("insuranceExpiryAt", event.target.value)}
          />
          <TextField
            id="car-technical-inspection"
            label={t.fields.technicalInspectionAt}
            type="date"
            value={values.technicalInspectionAt}
            onChange={(event) =>
              update("technicalInspectionAt", event.target.value)
            }
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label={t.fields.internalNotes} htmlFor="car-internal-notes">
              <Textarea
                id="car-internal-notes"
                rows={3}
                value={values.internalNotes}
                onChange={(event) => update("internalNotes", event.target.value)}
                maxLength={2000}
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.pricing}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.pricingHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextField
            id="car-daily-price"
            label={`${t.fields.dailyPrice} *`}
            error={errors.dailyPrice}
            type="number"
            min={0}
            step="0.01"
            value={values.dailyPrice}
            onChange={(event) => update("dailyPrice", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
          <TextField
            id="car-daily-price-1to6"
            label={`${t.fields.dailyPrice1to6} *`}
            error={errors.dailyPrice1to6}
            type="number"
            min={0}
            step="0.01"
            value={values.dailyPrice1to6}
            onChange={(event) => update("dailyPrice1to6", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
          <TextField
            id="car-daily-price-7plus"
            label={`${t.fields.dailyPrice7plus} *`}
            error={errors.dailyPrice7plus}
            type="number"
            min={0}
            step="0.01"
            value={values.dailyPrice7plus}
            onChange={(event) => update("dailyPrice7plus", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
          <TextField
            id="car-weekly-price"
            label={t.fields.weeklyPrice}
            error={errors.weeklyPrice}
            type="number"
            min={0}
            step="0.01"
            value={values.weeklyPrice}
            onChange={(event) => update("weeklyPrice", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
          <TextField
            id="car-monthly-price"
            label={t.fields.monthlyPrice}
            error={errors.monthlyPrice}
            type="number"
            min={0}
            step="0.01"
            value={values.monthlyPrice}
            onChange={(event) => update("monthlyPrice", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
          <TextField
            id="car-deposit"
            label={t.fields.deposit}
            error={errors.deposit}
            type="number"
            min={0}
            step="0.01"
            value={values.deposit}
            onChange={(event) => update("deposit", event.target.value)}
            placeholder="0.00"
            inputMode="decimal"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.features}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.featuresHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {features.length === 0 ? (
            <p className="text-sm text-admin-muted">{t.noFeatures}</p>
          ) : null}
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={feature}
                onChange={(event) =>
                  updateFeature(index, event.target.value)
                }
                placeholder={t.placeholders.feature}
                aria-label={`${t.fields.features} ${index + 1}`}
                maxLength={100}
              />
              <Button
                variant="ghost"
                size="sm"
                aria-label={t.removeFeature}
                title={t.removeFeature}
                onClick={() =>
                  setFeatures((previous) =>
                    previous.filter((_, i) => i !== index)
                  )
                }
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          ))}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setFeatures((previous) => [...previous, ""])}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {t.addFeature}
          </Button>
        </CardContent>
      </Card>

      {/* Advantages toggles */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.advantages}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.advantagesHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.hasInsurance}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.hasInsurance}
                aria-label={t.fields.hasInsurance}
                onClick={() => update("hasInsurance", !values.hasInsurance)}
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.hasInsurance ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.hasInsurance ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.hasInsurance ? t.yes : t.no}
              </span>
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.isExcellentCondition}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.isExcellentCondition}
                aria-label={t.fields.isExcellentCondition}
                onClick={() => update("isExcellentCondition", !values.isExcellentCondition)}
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.isExcellentCondition ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.isExcellentCondition ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.isExcellentCondition ? t.yes : t.no}
              </span>
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.hasBabySeat}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.hasBabySeat}
                aria-label={t.fields.hasBabySeat}
                onClick={() => update("hasBabySeat", !values.hasBabySeat)}
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.hasBabySeat ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.hasBabySeat ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.hasBabySeat ? t.yes : t.no}
              </span>
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.hasSecondDriver}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.hasSecondDriver}
                aria-label={t.fields.hasSecondDriver}
                onClick={() => update("hasSecondDriver", !values.hasSecondDriver)}
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.hasSecondDriver ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.hasSecondDriver ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.hasSecondDriver ? t.yes : t.no}
              </span>
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-admin-ink">
              {t.fields.hasRoofBars}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={values.hasRoofBars}
                aria-label={t.fields.hasRoofBars}
                onClick={() => update("hasRoofBars", !values.hasRoofBars)}
                className={cn(
                  "inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-gold-dark",
                  values.hasRoofBars ? "bg-admin-gold" : "bg-admin-border-strong"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-admin-on-gold shadow transition-all",
                    values.hasRoofBars ? "ms-auto" : "me-auto"
                  )}
                />
              </button>
              <span className="text-sm text-admin-muted">
                {values.hasRoofBars ? t.yes : t.no}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t.sections.description}</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            id="car-description"
            rows={5}
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder={t.placeholders.description}
            maxLength={5000}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.location}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.locationHint}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <Field
            label={t.fields.location}
            htmlFor="car-location"
            className="max-w-md"
          >
            <Select
              id="car-location"
              value={values.locationId}
              disabled={locations === null}
              onChange={(event) => update("locationId", event.target.value)}
            >
              {locations === null ? (
                <option value="">{t.locationLoading}</option>
              ) : null}
              <option value="">{t.noLocation}</option>
              {locationMissing && car?.locationId && car.locationName ? (
                <option value={car.locationId}>{car.locationName}</option>
              ) : null}
              {(locations ?? []).map((location) => (
                <option key={location.id} value={location.id}>
                  {location.city
                    ? `${location.name} — ${location.city}`
                    : location.name}
                </option>
              ))}
            </Select>
          </Field>
          {locationsFailed ? (
            <p className="mt-2 text-xs text-admin-warning-ink">{t.locationError}</p>
          ) : locations !== null && locations.length === 0 ? (
            <p className="mt-2 text-xs text-admin-muted">{t.locationEmpty}</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.media}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.mediaHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            aria-label={t.uploadLabel}
            onChange={(event) => {
              void uploadFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              void uploadFiles(Array.from(event.dataTransfer.files ?? []));
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
              dragActive
                ? "border-admin-gold bg-admin-gold-soft"
                : "border-admin-line bg-admin-bg/40"
            )}
          >
            <p className="text-xs text-admin-muted">{t.uploadHint}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={uploading > 0 || images.length >= MAX_IMAGES}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden />
                {uploading > 0 ? t.uploading : t.uploadLabel}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={images.length >= MAX_IMAGES}
                onClick={() =>
                  appendImage({ url: "", alt: "", isCover: false })
                }
              >
                <LinkIcon className="h-4 w-4" aria-hidden />
                {t.addImage}
              </Button>
            </div>
          </div>

          {images.length === 0 ? (
            <p className="text-sm text-admin-muted">{t.noImages}</p>
          ) : null}

          {images.map((image, index) => (
            <div
              key={`${index}-${image.url}`}
              className="rounded-lg border border-admin-line bg-admin-bg/40 p-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-admin-line bg-admin-bg">
                  <ImagePreview
                    src={image.url.trim()}
                    alt={image.alt || dict.fleet.detail.gallery.alt}
                  />
                  {image.isCover ? (
                    <span className="absolute bottom-1 start-1 rounded bg-admin-gold px-1.5 py-0.5 text-[10px] font-medium text-admin-on-gold">
                      {t.primaryImage}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <Field
                    label={t.fields.imageUrl}
                    htmlFor={`car-image-url-${index}`}
                    error={imageErrors[index]}
                  >
                    <Input
                      id={`car-image-url-${index}`}
                      value={image.url}
                      onChange={(event) =>
                        updateImage(index, { url: event.target.value })
                      }
                      placeholder={t.placeholders.imageUrl}
                      maxLength={2000}
                      autoComplete="off"
                    />
                  </Field>
                  <Field
                    label={t.fields.imageAlt}
                    htmlFor={`car-image-alt-${index}`}
                  >
                    <Input
                      id={`car-image-alt-${index}`}
                      value={image.alt}
                      onChange={(event) =>
                        updateImage(index, { alt: event.target.value })
                      }
                      placeholder={t.placeholders.imageAlt}
                      maxLength={250}
                    />
                  </Field>
                </div>
                <div className="flex items-center gap-1 sm:flex-col sm:items-end">
                  <Button
                    type="button"
                    variant={image.isCover ? "primary" : "ghost"}
                    size="sm"
                    aria-label={t.setCover}
                    title={t.setCover}
                    aria-pressed={image.isCover}
                    disabled={image.isCover}
                    onClick={() => setCover(index)}
                  >
                    <Star className="h-4 w-4" aria-hidden />
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={t.moveUp}
                      title={t.moveUp}
                      disabled={index === 0}
                      onClick={() => moveImage(index, -1)}
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={t.moveDown}
                      title={t.moveDown}
                      disabled={index === images.length - 1}
                      onClick={() => moveImage(index, 1)}
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={t.removeImage}
                      title={t.removeImage}
                      onClick={() => removeImage(index)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>{t.sections.status}</CardTitle>
            <p className="mt-1 text-xs text-admin-muted">
              {t.sections.statusHint}
            </p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t.fields.status}
            htmlFor="car-status"
          >
            <Select
              id="car-status"
              value={values.status}
              onChange={(event) => update("status", event.target.value)}
            >
              {statusOptions.map((value) => (
                <option key={value} value={value}>
                  {tEnum(dict, "carStatus", value)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t.fields.operationalStatus}
            htmlFor="car-operational-status"
          >
            <Select
              id="car-operational-status"
              value={values.operationalStatus}
              onChange={(event) =>
                update("operationalStatus", event.target.value)
              }
            >
              {CAR_OPERATIONAL_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {tEnum(dict, "operationalStatus", value)}
                </option>
              ))}
            </Select>
          </Field>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button variant="secondary" onClick={cancel} disabled={saving}>
          {t.cancel}
        </Button>
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? t.saving : isEdit ? t.save : t.create}
        </Button>
      </div>
    </form>
  );
}
