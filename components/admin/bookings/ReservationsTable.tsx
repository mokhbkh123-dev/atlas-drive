"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  CalendarDays,
  CalendarSearch,
  Car,
  CheckCheck,
  CheckCircle2,
  Eye,
  MoreVertical,
  Pencil,
  PlayCircle,
  Trash2,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getDict, tApiError, tEnum, type Locale } from "@/i18n";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils";
import { ConfirmDialog, Dropdown, DropdownDivider, DropdownItem } from "@/components/admin/ui";
import ReservationPanel from "@/components/admin/agenda/ReservationPanel";
import type { AgendaBooking } from "@/components/admin/agenda/types";
import { AdminPrice } from "@/components/admin/Currency";
import type { PaymentState, ReservationRow } from "./types";

const STATUS_PILL: Record<string, string> = {
  PENDING: "border-admin-warning/30 bg-admin-warning/10 text-admin-warning-ink",
  CONFIRMED: "border-admin-success/30 bg-admin-success/10 text-admin-success-ink",
  READY_FOR_PICKUP: "border-admin-success/30 bg-admin-success/10 text-admin-success-ink",
  IN_PROGRESS: "border-admin-info/30 bg-admin-info/10 text-admin-info-ink",
  COMPLETED: "border-admin-line bg-admin-bg text-admin-muted",
  REJECTED: "border-admin-danger/30 bg-admin-danger/10 text-admin-danger-ink",
  CANCELLED: "border-admin-danger/30 bg-admin-danger/10 text-admin-danger-ink",
};

const PAYMENT_PILL: Record<PaymentState, string> = {
  paid: "border-admin-success/30 bg-admin-success/10 text-admin-success-ink",
  partial: "border-admin-warning/30 bg-admin-warning/10 text-admin-warning-ink",
  unpaid: "border-admin-line bg-admin-bg text-admin-muted",
  refunded: "border-admin-info/30 bg-admin-info/10 text-admin-info-ink",
};

function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]!.toUpperCase())
      .join("") || "?"
  );
}

function toAgendaBooking(row: ReservationRow): AgendaBooking {
  return {
    id: row.id,
    ref: row.ref,
    carId: row.carId,
    status: row.status,
    source: row.source,
    startIso: row.pickupIso,
    endIso: row.returnIso,
    days: row.days,
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    customerEmail: row.customerEmail,
    licence: row.licence,
    customerNotes: row.customerNotes,
    pickupLocation: row.pickupLocation,
    returnLocation: row.returnLocation,
    carLabel: row.carLabel,
    carModel: row.carModel,
    plate: row.plate,
    dailyPrice: row.dailyPrice,
    extrasTotal: row.extrasTotal,
    discount: row.discount,
    deposit: row.deposit,
    total: row.total,
    paid: row.paid,
    payment: row.payment,
    contract: row.contract,
    invoice: row.invoice,
    createdIso: row.createdIso,
  };
}

type StatusAction = {
  status: "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "REJECTED";
  icon: LucideIcon;
  title: string;
  description: string;
  destructive: boolean;
};

type DeleteAction = {
  type: "delete";
  icon: LucideIcon;
  title: string;
  description: string;
  destructive: true;
};

type AnyAction = StatusAction | DeleteAction;

function actionsFor(row: ReservationRow, labels: ReturnType<typeof getDict>["reservations"]["management"]["actions"]): AnyAction[] {
  const describe = (template: string) => template.replace("{ref}", row.ref);
  const statusActions: StatusAction[] = [];
  if (row.status === "PENDING") {
    statusActions.push(
      {
        status: "CONFIRMED",
        icon: CheckCircle2,
        title: labels.confirmTitle,
        description: describe(labels.confirmDesc),
        destructive: false,
      },
      {
        status: "REJECTED",
        icon: XCircle,
        title: labels.rejectTitle,
        description: describe(labels.rejectDesc),
        destructive: true,
      },
      {
        status: "CANCELLED",
        icon: Ban,
        title: labels.cancelTitle,
        description: describe(labels.cancelDesc),
        destructive: true,
      }
    );
  } else if (row.status === "CONFIRMED" || row.status === "READY_FOR_PICKUP") {
    statusActions.push(
      {
        status: "IN_PROGRESS",
        icon: PlayCircle,
        title: labels.startTitle,
        description: describe(labels.startDesc),
        destructive: false,
      },
      {
        status: "CANCELLED",
        icon: Ban,
        title: labels.cancelTitle,
        description: describe(labels.cancelDesc),
        destructive: true,
      }
    );
  } else if (row.status === "IN_PROGRESS") {
    statusActions.push(
      {
        status: "COMPLETED",
        icon: CheckCheck,
        title: labels.completeTitle,
        description: describe(labels.completeDesc),
        destructive: false,
      }
    );
  }
  // Always add delete action (with Trash2 icon in red)
  const deleteAction: DeleteAction = {
    type: "delete",
    icon: Trash2,
    title: labels.deleteTitle,
    description: labels.deleteDesc,
    destructive: true,
  };
  return [...statusActions, deleteAction];
}

export default function ReservationsTable({
  lang,
  rows,
  footer,
}: {
  lang: Locale;
  rows: ReservationRow[];
  footer?: React.ReactNode;
}) {
  const dict = getDict(lang);
  const t = dict.reservations.management;
  const router = useRouter();
  const [selected, setSelected] = useState<ReservationRow | null>(null);
  const [pending, setPending] = useState<{ row: ReservationRow; action: AnyAction } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [financialConflict, setFinancialConflict] = useState<{
    invoice: { id: string; number: string; status: string } | null;
    contract: { id: string; number: string; status: string } | null;
    paymentsCount: number;
  } | null>(null);

  const apply = async () => {
    if (!pending) return;
    setBusy(true);
    setError("");
    setFinancialConflict(null);
    try {
      const res = await fetch(`/api/admin/bookings/${pending.row.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.code === "HAS_FINANCIAL_DOCUMENTS") {
          setFinancialConflict(data.financial);
          setPending(null);
          setBusy(false);
          return;
        }
        setError(tApiError(dict, data?.code, data) || t.actions.error);
        setBusy(false);
        return;
      }
      setPending(null);
      setBusy(false);
      router.refresh();
    } catch {
      setError(t.actions.error);
      setBusy(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-admin-line bg-admin-surface shadow-[var(--admin-shadow-card)]">
      {error ? (
        <p
          role="alert"
          className="border-b border-admin-danger/30 bg-admin-danger/10 px-4 py-2.5 text-xs text-admin-danger-ink"
        >
          {error}
        </p>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1060px] border-collapse text-start">
          <thead>
            <tr className="border-b border-admin-line bg-admin-bg/70">
              {[
                t.table.ref,
                t.table.client,
                t.table.vehicle,
                t.table.period,
                t.table.amount,
                t.table.status,
                t.table.payment,
                t.table.actions,
              ].map((label, index) => (
                <th
                  key={label}
                  scope="col"
                  className={`whitespace-nowrap px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-wide text-admin-muted-2 ${
                    index === 7 ? "text-end" : "text-start"
                  }`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center">
                  <CalendarSearch className="mx-auto h-8 w-8 text-admin-gold-ink" aria-hidden />
                  <p className="mt-2 text-sm font-semibold text-admin-ink">{t.table.emptyTitle}</p>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-admin-muted">{t.table.emptyHint}</p>
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const actions = actionsFor(row, t.actions);
                const daysLabel = (row.days > 1 ? t.table.days : t.table.day).replace(
                  "{count}",
                  String(row.days)
                );
                return (
                  <tr
                    key={row.id}
                    className="border-b border-admin-line/70 align-middle transition-colors last:border-b-0 hover:bg-admin-gold-soft/40"
                  >
                    <td className="px-3 py-3">
                      <p className="whitespace-nowrap text-[12px] font-bold leading-4 text-admin-ink" dir="ltr">
                        {row.ref}
                      </p>
                      <p className="mt-0.5 whitespace-nowrap text-[10.5px] text-admin-muted-2" dir="ltr">
                        {formatDateTime(row.createdIso, lang)}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f2cf8a,#c58a16)] text-[10px] font-extrabold text-admin-on-gold">
                          {initialsOf(row.customerName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-admin-ink">
                            {row.customerName}
                          </p>
                          {row.customerPhone ? (
                            <p className="truncate text-[10.5px] text-admin-muted-2" dir="ltr">
                              {row.customerPhone}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {row.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={row.image}
                            alt=""
                            loading="lazy"
                            className="h-9 w-[54px] shrink-0 rounded-md border border-admin-line object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-[54px] shrink-0 items-center justify-center rounded-md border border-admin-line bg-admin-bg text-admin-muted-2">
                            <Car className="h-4 w-4" aria-hidden />
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-admin-ink">
                            {row.carModel}
                          </p>
                          <p className="truncate text-[10.5px] text-admin-muted-2" dir="ltr">
                            {row.plate || t.table.noPlate}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-start gap-1.5">
                        <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-admin-gold-ink" aria-hidden />
                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-[11.5px] font-medium text-admin-ink" dir="ltr">
                            {formatDate(row.pickupIso, lang)} → {formatDate(row.returnIso, lang)}
                          </p>
                          <p className="whitespace-nowrap text-[10.5px] text-admin-muted-2" dir="ltr">
                            {daysLabel} · {formatTime(row.pickupIso, lang)} → {formatTime(row.returnIso, lang)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[12px] font-bold text-admin-ink">
                      <AdminPrice amount={row.total} lang={lang} />
                    </td>
                    <td className="px-3 py-3">
                      <Pill tone={STATUS_PILL[row.status] ?? STATUS_PILL.COMPLETED}>
                        {tEnum(dict, "bookingStatus", row.status)}
                      </Pill>
                    </td>
                    <td className="px-3 py-3">
                      <Pill tone={PAYMENT_PILL[row.payment]}>{t.payment[row.payment]}</Pill>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelected(row)}
                          title={t.table.view}
                          aria-label={`${t.table.view} — ${row.ref}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
                        >
                          <Eye className="h-4 w-4" aria-hidden />
                        </button>
                        <Link
                          href={`/${lang}/admin/bookings/${row.id}`}
                          title={t.table.edit}
                          aria-label={`${t.table.edit} — ${row.ref}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                        {actions.length > 0 ? (
                          <Dropdown
                            label={t.table.more}
                            panelClassName="w-64"
                            trigger={({ onClick, ...attrs }) => (
                              <button
                                type="button"
                                onClick={onClick}
                                {...attrs}
                                title={t.table.more}
                                aria-label={`${t.table.more} — ${row.ref}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-admin-border-strong text-admin-muted transition-colors hover:border-admin-gold-dark hover:text-admin-gold-ink"
                              >
                                <MoreVertical className="h-4 w-4" aria-hidden />
                              </button>
                            )}
                          >
                            {(close) => (
                              <>
                                {actions.map((action, index) => (
                                  <div key={index}>
                                    {index > 0 ? <DropdownDivider /> : null}
                                    <DropdownItem
                                      icon={action.icon}
                                      className={action.destructive ? "text-admin-danger-ink" : undefined}
                                      onClick={() => {
                                        close();
                                        setPending({ row, action });
                                      }}
                                    >
                                      {action.title}
                                    </DropdownItem>
                                  </div>
                                ))}
                              </>
                            )}
                          </Dropdown>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {footer}

      {selected ? (
        <ReservationPanel
          lang={lang}
          booking={toAgendaBooking(selected)}
          onClose={() => setSelected(null)}
        />
      ) : null}

      <ConfirmDialog
        open={pending !== null}
        onClose={() => (busy ? null : setPending(null))}
        onConfirm={apply}
        title={pending?.action.title ?? ""}
        description={pending?.action.description}
        confirmLabel={t.actions.confirmBtn}
        cancelLabel={t.actions.dismiss}
        destructive={pending?.action.destructive ?? true}
        loading={busy}
      />

      {financialConflict ? (
        <ConfirmDialog
          open={true}
          onClose={() => setFinancialConflict(null)}
          onConfirm={() => setFinancialConflict(null)}
          title={t.actions.deleteTitle}
          description={
            `${t.actions.deleteDesc}\n\n` +
            (financialConflict.invoice ? `Facture: ${financialConflict.invoice.number} (${financialConflict.invoice.status})\n` : "") +
            (financialConflict.contract ? `Contrat: ${financialConflict.contract.number} (${financialConflict.contract.status})\n` : "") +
            (financialConflict.paymentsCount > 0 ? `Paiements enregistrés: ${financialConflict.paymentsCount}\n` : "") +
            "\nUtilisez l'archivage sécurisé au lieu de la suppression."
          }
          confirmLabel={t.actions.dismiss}
          cancelLabel=""
          destructive={false}
          loading={false}
        />
      ) : null}
    </div>
  );
}
