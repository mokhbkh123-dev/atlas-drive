import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";

import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import CustomerForm from "@/components/admin/customers/CustomerForm";

export default async function NewCustomerPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  await requireModule(lang, "customers");
  const t = getDict(lang).customers.form;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href={`/${lang}/admin/customers`}
          className="inline-flex items-center gap-1 text-xs text-admin-muted-2 hover:text-admin-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
          {t.back}
        </Link>
        <h1 className="text-lg font-semibold text-admin-ink">{t.pageTitle}</h1>
      </div>

      <p className="flex items-center gap-2 text-sm text-admin-muted-2">
        <Users className="h-4 w-4" />
        {t.pageSubtitle}
      </p>

      <CustomerForm lang={lang} />
    </div>
  );
}
