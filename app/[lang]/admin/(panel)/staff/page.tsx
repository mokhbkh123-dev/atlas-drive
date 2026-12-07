import Link from "next/link";
import type { User } from "@prisma/client";
import { UserCog, UserPlus, ShieldCheck } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { displayAccountEmail, displayAccountName } from "@/lib/identity";

export const dynamic = "force-dynamic";

type StaffUser = Pick<
  User,
  "id" | "name" | "email" | "role" | "isActive" | "createdAt" | "lastLoginAt"
>;

export default async function AdminStaffPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "staff");
  const dict = getDict(lang);
  const t = dict.staff;

  let users: StaffUser[] = [];
  try {
    users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, lastLoginAt: true },
    });
  } catch (error) {
    console.error("Load users error:", error);
  }

  const formatDay = (d: Date | null) => (d ? formatDate(d, lang) : "—");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-admin-ink">{t.title}</h1>
          <p className="mt-1 text-xs text-admin-muted-2">{t.subtitle}</p>
        </div>
        <Link href={`/${lang}/admin/staff/new`} className="inline-flex items-center gap-2 rounded-lg bg-admin-gold px-3 py-2 text-sm font-medium text-admin-on-gold hover:bg-admin-gold-light">
          <UserPlus className="h-4 w-4" />
          {t.add}
        </Link>
      </div>

      <div className="rounded-xl border border-admin-line bg-admin-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-admin-surface-elevated">
              <tr>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.name}</th>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.email}</th>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.role}</th>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.status}</th>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.createdAt}</th>
                <th className="px-4 py-3 text-start font-medium text-admin-muted">{t.columns.lastLogin}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-line">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-admin-muted-2">
                    <UserCog className="mx-auto mb-2 h-6 w-6" />
                    {t.empty}
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-admin-bg">
                    <td className="px-4 py-3 text-admin-ink">{displayAccountName(u.name)}</td>
                    <td className="px-4 py-3 text-admin-muted">{displayAccountEmail(u.email, t.historicalEmail)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-admin-gold-soft px-2 py-0.5 text-xs text-admin-gold-ink">
                        <ShieldCheck className="h-3 w-3" />
                        {dict.enums.role[u.role as keyof typeof dict.enums.role] ?? u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${u.isActive ? "bg-admin-success/10 text-admin-success-ink" : "bg-admin-danger/10 text-admin-danger-ink"}`}>
                        {u.isActive ? t.status.active : t.status.inactive}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-admin-muted">{formatDay(u.createdAt)}</td>
                    <td className="px-4 py-3 text-admin-muted">{formatDay(u.lastLoginAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
