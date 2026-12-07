import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import type { ContractStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale, tEnum } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { effectiveSigningStatus } from "@/lib/contract-signing";
import {
  Badge,
  Card,
  EmptyState,
  PageHeader,
  Table,
  TD,
  TH,
  TR,
  inputClass,
  type BadgeTone,
} from "@/components/admin/ui";
import { AdminPrice } from "@/components/admin/Currency";

export const dynamic = "force-dynamic";

const STATUSES: ContractStatus[] = ["DRAFT", "ACTIVE", "COMPLETED", "CANCELLED", "ARCHIVED"];

const STATUS_TONE: Record<ContractStatus, BadgeTone> = {
  DRAFT: "neutral",
  ACTIVE: "success",
  COMPLETED: "navy",
  CANCELLED: "danger",
  ARCHIVED: "warning",
};

const SIGNING_TONE: Record<string, BadgeTone> = {
  NOT_SENT: "neutral",
  PENDING: "warning",
  SIGNED: "success",
  EXPIRED: "danger",
  REVOKED: "danger",
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default async function AdminContractsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "contracts");
  const t = dict.contracts;

  const raw = await searchParams;
  const statusParam = first(raw.status);
  const status = STATUSES.includes(statusParam as ContractStatus)
    ? (statusParam as ContractStatus)
    : undefined;
  const q = (first(raw.q) ?? "").trim().slice(0, 60);

  const where: Prisma.ContractWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { number: { contains: q } },
            { customer: { name: { contains: q } } },
            { car: { name: { contains: q } } },
            { car: { brand: { contains: q } } },
            { car: { model: { contains: q } } },
          ],
        }
      : {}),
  };

  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 86_400_000);

  const [contracts, counts, expiring] = await Promise.all([
    prisma.contract.findMany({
      where,
      include: {
        car: { select: { name: true, brand: true, model: true } },
        customer: { select: { name: true } },
        booking: { select: { publicRef: true } },
        signLinks: {
          where: { revokedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { expiresAt: true, revokedAt: true },
        },
      },
      orderBy: [{ createdAt: "desc" }],
    }),
    prisma.contract.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.contract.count({
      where: { status: "ACTIVE", endAt: { gte: now, lte: weekAhead }, archivedAt: null },
    }),
  ]);

  const countByStatus = Object.fromEntries(
    counts.map((row) => [row.status, row._count._all])
  ) as Record<string, number>;
  const isFiltered = Boolean(status || q);

  const summary = [
    { key: "active", value: countByStatus.ACTIVE ?? 0 },
    { key: "draft", value: countByStatus.DRAFT ?? 0 },
    { key: "expiring", value: expiring },
    { key: "archived", value: countByStatus.ARCHIVED ?? 0 },
  ] as const;

  return (
    <div className="space-y-5">
      <PageHeader
        title={t.title}
        description={t.subtitle}
        actions={
          <Link
            href={`/${lang}/admin/contracts/new`}
            className="inline-flex items-center gap-2 rounded-lg bg-admin-gold px-3.5 py-2 text-xs font-semibold text-admin-on-gold transition-colors hover:bg-admin-gold-light"
          >
            <Plus className="h-4 w-4" aria-hidden />
            {t.new}
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.key}
            className="rounded-xl border border-admin-line bg-admin-surface px-4 py-3 shadow-[var(--admin-shadow-card)]"
          >
            <p className="text-[11px] font-medium text-admin-muted">{t.summary[item.key]}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-admin-ink">{item.value}</p>
          </div>
        ))}
      </div>

      <form method="get" className="flex flex-wrap items-center gap-2">
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label={t.filters.allStatuses}
          className={`${inputClass} w-auto`}
        >
          <option value="">{t.filters.allStatuses}</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {tEnum(dict, "contractStatus", value)}
            </option>
          ))}
        </select>
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={60}
          placeholder={t.filters.search}
          className={`${inputClass} w-60`}
        />
        <button
          type="submit"
          className="rounded-lg bg-admin-ink px-3 py-2 text-xs font-semibold text-admin-surface transition-opacity hover:opacity-85"
        >
          {t.filters.apply}
        </button>
        {isFiltered ? (
          <Link
            href={`/${lang}/admin/contracts`}
            className="rounded-lg border border-admin-border-strong px-3 py-2 text-xs text-admin-muted hover:bg-admin-bg"
          >
            {t.filters.reset}
          </Link>
        ) : null}
        <span className="ms-auto text-xs text-admin-muted-2">
          {t.filters.results.replace("{count}", String(contracts.length))}
        </span>
      </form>

      {contracts.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t.table.empty}
          description={t.table.emptyDescription}
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <thead>
              <TR>
                <TH>{t.table.number}</TH>
                <TH>{t.table.customer}</TH>
                <TH>{t.table.vehicle}</TH>
                <TH>{t.table.period}</TH>
                <TH className="text-end">{t.table.total}</TH>
                <TH>{t.table.status}</TH>
                <TH>{t.table.signature}</TH>
                <TH />
              </TR>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <TR key={contract.id}>
                  <TD>
                    <span dir="ltr" className="font-mono text-xs text-admin-ink">
                      {contract.number}
                    </span>
                    {contract.booking ? (
                      <span dir="ltr" className="mt-0.5 block text-[10.5px] text-admin-muted-2">
                        {contract.booking.publicRef}
                      </span>
                    ) : null}
                  </TD>
                  <TD className="text-xs text-admin-ink">
                    {contract.customer?.name ?? "—"}
                  </TD>
                  <TD className="text-xs text-admin-muted">
                    {contract.car.name || `${contract.car.brand} ${contract.car.model}`}
                  </TD>
                  <TD className="whitespace-nowrap text-[11px] text-admin-muted">
                    {formatDate(contract.startAt, lang)} → {formatDate(contract.endAt, lang)}
                  </TD>
                  <TD className="whitespace-nowrap text-end text-xs font-semibold text-admin-ink">
                    <AdminPrice amount={Number(contract.total)} lang={lang} />
                  </TD>
                  <TD>
                    <Badge tone={STATUS_TONE[contract.status]}>
                      {tEnum(dict, "contractStatus", contract.status)}
                    </Badge>
                  </TD>
                  <TD>
                    <Badge
                      tone={
                        SIGNING_TONE[
                          effectiveSigningStatus(
                            contract.signingStatus,
                            contract.signLinks[0] ?? null
                          )
                        ] ?? "neutral"
                      }
                    >
                      {dict.contracts.signing.statuses[
                        effectiveSigningStatus(
                          contract.signingStatus,
                          contract.signLinks[0] ?? null
                        )
                      ] ?? contract.signingStatus}
                    </Badge>
                  </TD>
                  <TD className="text-end">
                    <Link
                      href={`/${lang}/admin/contracts/${contract.id}`}
                      className="text-xs font-semibold text-admin-gold-ink hover:underline"
                    >
                      {t.table.details}
                    </Link>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
