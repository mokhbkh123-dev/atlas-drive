import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import { readSettings } from "@/lib/settings";
import SettingsForm from "./SettingsForm";
import SecurityCard from "./SecurityCard";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "settings");

  const stored = await readSettings();

  // What the public pages fall back to when the owner never set a value.
  const defaults = {
    whatsapp_number:
      process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    contact_email: dict.contact.emailValue,
    contact_address: dict.contact.addressValue,
    contact_hours: dict.contact.hoursValue,
    contact_website: "",
    facebook_url: "",
    instagram_url: "",
    tiktok_url: "",
    youtube_url: "",
    // No rate until the owner states one: an invoice is issued tax free.
    invoice_tax_rate: "",
    // Empty by default: the contract verso only appears once the owner
    // stores terms they approved, never with invented clauses.
    contract_terms: "",
    // Seven days, matching the documented default of the signing links.
    contract_link_ttl_hours: "168",
  } as const;

  const t = dict.admin.settings;
  const fields = (Object.keys(defaults) as (keyof typeof defaults)[]).map((key) => ({
    key,
    label: t.fields[key],
    hint: t.hints[key],
    value: stored[key] ?? defaults[key],
    stored: Boolean(stored[key]),
    type: key === "contract_terms" ? "textarea" as const
      : key.endsWith("_url") ? "url" as const
      : key === "whatsapp_number" ? "tel" as const
      : key === "contact_email" ? "email" as const
      : "text" as const,
    section: key === "contract_terms" || key === "contract_link_ttl_hours" ? "contract" as const
      : key.endsWith("_url") ? "social" as const
      : key === "invoice_tax_rate" ? "billing" as const
      : "contact" as const,
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-admin-ink">{t.title}</h1>
      </div>

      <SettingsForm lang={lang} fields={fields} />

      <SecurityCard lang={lang} />

      <SecurityCard lang={lang} />

      <div className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="mb-3 text-sm font-semibold text-admin-ink">{t.readOnlyTitle}</h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between border-b border-admin-line pb-2">
            <span className="text-admin-muted-2">{t.siteUrl}</span>
            <span className="text-admin-ink" dir="ltr">
              {siteUrl || t.envNotSet}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-admin-muted-2">{t.currency}</span>
            <span className="text-admin-ink">{t.currencyValue}</span>
          </div>
        </div>
        <p className="mt-3 text-xs text-admin-muted-2">{t.readOnlyHint}</p>
      </div>
    </div>
  );
}
