import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Printer } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatDateTime } from "@/lib/utils";
import { Badge, Card, type BadgeTone } from "@/components/admin/ui";
import ContractActions from "@/components/admin/contracts/ContractActions";
import ContractEditor, { type ContractEditorData } from "@/components/admin/contracts/ContractEditor";
import SigningPanel from "@/components/admin/contracts/SigningPanel";
import { effectiveSigningStatus } from "@/lib/contract-signing";
import { AdminPrice } from "@/components/admin/Currency";

export const dynamic = "force-dynamic";

const STATUS_TONE: Record<string, BadgeTone> = {
  DRAFT: "neutral",
  ACTIVE: "success",
  COMPLETED: "navy",
  CANCELLED: "danger",
  ARCHIVED: "warning",
};

function dateInput(value: Date | null): string {
  return value ? value.toISOString().slice(0, 10) : "";
}

/** The renderer splits a single stored name the same way. */
function nameParts(first: string | null, last: string | null, full: string | null) {
  if (first || last) return { firstName: first ?? "", lastName: last ?? "" };
  const trimmed = (full || "").trim();
  if (!trimmed) return { firstName: "", lastName: "" };
  const parts = trimmed.split(/\s+/);
  return parts.length > 1
    ? { firstName: parts[0], lastName: parts.slice(1).join(" ") }
    : { firstName: "", lastName: trimmed };
}

function equipmentList(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((key): key is string => typeof key === "string")
      : [];
  } catch {
    return [];
  }
}

function damageList(raw: string | null): { x: number; y: number }[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((point): point is { x: number; y: number } => {
      const candidate = point as { x?: unknown; y?: unknown };
      return (
        !!point &&
        typeof point === "object" &&
        typeof candidate.x === "number" &&
        typeof candidate.y === "number"
      );
    });
  } catch {
    return [];
  }
}

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { id } = await params;
  const lang = await resolveLocale(params);
  await requireModule(lang, "contracts");
  const dict = getDict(lang);
  const t = dict.contracts.detail;

  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      car: {
        select: {
          id: true,
          name: true,
          brand: true,
          model: true,
          plateNumber: true,
          category: true,
          fuelType: true,
        },
      },
      customer: { select: { id: true, name: true, phone: true, email: true, licenseNumber: true } },
      booking: { select: { id: true, publicRef: true, customerName: true } },
      createdBy: { select: { name: true } },
      signLinks: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { expiresAt: true, revokedAt: true },
      },
    },
  });
  if (!contract) notFound();

  const signingStatus = effectiveSigningStatus(contract.signingStatus, contract.signLinks[0] ?? null);

  const carName = contract.car.name || `${contract.car.brand} ${contract.car.model}`;
  const names = nameParts(
    contract.customerFirstName,
    contract.customerLastName,
    contract.customerName ?? contract.customer?.name ?? null
  );
  const signerName =
    `${names.firstName} ${names.lastName}`.trim() ||
    contract.customerName ||
    contract.customer?.name ||
    "";
  const rows: { label: string; value: React.ReactNode }[] = [
    { label: t.period, value: `${formatDateTime(contract.startAt, lang)} → ${formatDateTime(contract.endAt, lang)}` },
    { label: t.vehicle, value: carName },
    {
      label: t.customer,
      value: contract.customer
        ? `${contract.customer.name}${contract.customer.phone ? ` · ${contract.customer.phone}` : ""}`
        : contract.booking?.customerName ?? "—",
    },
    { label: t.rate, value: <AdminPrice amount={Number(contract.dailyRate)} lang={lang} /> },
    { label: t.deposit, value: <AdminPrice amount={Number(contract.deposit)} lang={lang} /> },
    {
      label: t.locations,
      value: `${t.pickup}: ${contract.pickupLocation ?? "—"} · ${t.return}: ${contract.returnLocation ?? "—"}`,
    },
    {
      label: t.booking,
      value: contract.booking ? (
        <Link
          href={`/${lang}/admin/bookings/${contract.booking.id}`}
          className="font-mono text-admin-gold-ink hover:underline"
          dir="ltr"
        >
          {contract.booking.publicRef}
        </Link>
      ) : (
        "—"
      ),
    },
    { label: t.createdBy, value: contract.createdBy?.name ?? "—" },
    { label: t.createdAt, value: formatDateTime(contract.createdAt, lang) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href={`/${lang}/admin/contracts`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-muted transition-colors hover:text-admin-gold-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
            {t.back}
          </Link>
          <h1 className="mt-2 flex flex-wrap items-center gap-2.5 text-lg font-semibold text-admin-ink">
            <FileText className="h-5 w-5 text-admin-gold-ink" aria-hidden />
            <span dir="ltr" className="font-mono">
              {contract.number}
            </span>
            <Badge tone={STATUS_TONE[contract.status] ?? "neutral"}>
              {tEnum(dict, "contractStatus", contract.status)}
            </Badge>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <a
            href={`/api/admin/contracts/${contract.id}/pdf`}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-gradient-to-r from-admin-gold to-[#b8943a] px-3 text-xs font-semibold text-admin-on-gold transition-colors hover:from-admin-gold-light hover:to-admin-gold"
          >
            <Download className="h-4 w-4" aria-hidden />
            {t.downloadPdf}
          </a>
          <a
            href={`/api/admin/contracts/${contract.id}/pdf?inline=1#toolbar=0&navpanes=0&statusbar=0&view=Fit`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-admin-border-strong bg-admin-surface px-3 text-xs font-semibold text-admin-ink transition-colors hover:border-admin-gold-dark"
          >
            <Printer className="h-4 w-4" aria-hidden />
            {t.printA4}
          </a>
        </div>
      </div>

      <SigningPanel
        lang={lang}
        contractId={contract.id}
        number={contract.number}
        contractStatus={contract.status}
        signingStatus={signingStatus}
        signedAt={contract.signedAt ? contract.signedAt.toISOString() : null}
        signedDocumentHash={contract.signedDocumentHash}
        signatureSource={contract.signatureSource}
        clientName={signerName}
        clientPhone={contract.customerPhone ?? contract.customer?.phone ?? null}
      />

      <ContractActions
        lang={lang}
        contractId={contract.id}
        status={contract.status}
        signingStatus={signingStatus}
        defaultSignerName={signerName}
      />

      {contract.status === "DRAFT" && signingStatus !== "PENDING" && signingStatus !== "SIGNED" ? (
        <ContractEditor
          lang={lang}
          data={{
            id: contract.id,
            customerFirstName: names.firstName,
            customerLastName: names.lastName,
            customerPhone: contract.customerPhone ?? contract.customer?.phone ?? "",
            customerEmail: contract.customerEmail ?? contract.customer?.email ?? "",
            customerAddress: contract.customerAddress ?? "",
            customerBirthDate: dateInput(contract.customerBirthDate),
            customerCin: contract.customerCin ?? "",
            customerCinIssuedAt: dateInput(contract.customerCinIssuedAt),
            customerLicense: contract.customerLicense ?? contract.customer?.licenseNumber ?? "",
            customerLicenseAt: dateInput(contract.customerLicenseAt),
            secondDriverName: contract.secondDriverName ?? "",
            secondDriverLicense: contract.secondDriverLicense ?? "",
            secondDriverLicenseAt: dateInput(contract.secondDriverLicenseAt),
            secondDriverLicensePlace: contract.secondDriverLicensePlace ?? "",
            carPlate: contract.carPlate ?? contract.car.plateNumber ?? "",
            carCategory: contract.carCategory ?? contract.car.category ?? "",
            carFuel: contract.carFuel ?? contract.car.fuelType ?? "",
            fuelLevel: contract.fuelLevel ?? "",
            equipment: equipmentList(contract.equipment),
            kmStart: contract.kmStart !== null ? String(contract.kmStart) : "",
            kmReturn: contract.kmReturn !== null ? String(contract.kmReturn) : "",
            observations: contract.observations ?? "",
            damages: damageList(contract.damages),
            insuranceAllRisk: contract.insuranceAllRisk,
            insurancePassengers: contract.insurancePassengers,
            deposit: String(Number(contract.deposit)),
            checkNumber: contract.checkNumber ?? "",
            paymentNote: contract.paymentNote ?? "",
          }}
        />
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-admin-line px-4 py-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-admin-muted-2">
            {t.previewTitle}
          </h2>
          <span className="text-[11px] text-admin-muted-2">A4 · 210 × 297 mm</span>
        </div>
        <iframe
          src={`/api/admin/contracts/${contract.id}/pdf?inline=1#toolbar=0&navpanes=0&statusbar=0&view=Fit`}
          title={t.previewTitle}
          className="h-[900px] w-full bg-admin-surface-elevated print:hidden"
        />
      </Card>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-admin-muted-2">
                  {row.label}
                </dt>
                <dd className="mt-1 text-sm text-admin-ink">{row.value}</dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-admin-muted-2">
                {t.total}
              </dt>
              <dd className="mt-1 text-xl font-bold text-admin-ink" dir="ltr">
                <AdminPrice amount={Number(contract.total)} lang={lang} />
              </dd>
            </div>
          </dl>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-admin-ink">{t.signature}</h2>
            {contract.signatureData ? (
              <>
                <p className="mt-1 text-xs text-admin-muted">
                  {t.signedBy} {contract.signedByName} · {t.signedAt}{" "}
                  {contract.signedAt ? formatDateTime(contract.signedAt, lang) : "—"}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={contract.signatureData}
                  alt={t.signature}
                  className="mt-3 h-28 w-full rounded-lg border border-admin-line bg-white object-contain"
                />
              </>
            ) : (
              <p className="mt-2 text-xs text-admin-muted-2">{t.signNow}</p>
            )}
          </Card>

          {contract.notes ? (
            <Card className="p-5">
              <h2 className="text-sm font-semibold text-admin-ink">{t.notes}</h2>
              <p className="mt-2 whitespace-pre-line text-xs leading-5 text-admin-muted">
                {contract.notes}
              </p>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
