import { prisma } from "@/lib/prisma";

/**
 * Keys the owner can set from `/admin/settings`.
 *
 * Every one of them changes how the site behaves or what it displays, so the
 * form never offers a field that does nothing. `lib/whatsapp.ts`, the footer and
 * the contact page resolve through this list; `lib/invoicing.ts` reads the VAT
 * rate from it.
 */
export const SETTING_KEYS = [
  "whatsapp_number",
  "contact_email",
  "contact_address",
  "contact_hours",
  "contact_website",
  "facebook_url",
  "instagram_url",
  "tiktok_url",
  "youtube_url",
  "invoice_tax_rate",
  "contract_terms",
  "contract_link_ttl_hours",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

export type StoredSettings = Partial<Record<SettingKey, string>>;

/** Stored values only; blanks and read failures resolve to "nothing configured". */
export async function readSettings(): Promise<StoredSettings> {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: [...SETTING_KEYS] } },
    });
    const stored: StoredSettings = {};
    for (const row of rows) {
      const value = row.value.trim();
      if (value) stored[row.key as SettingKey] = value;
    }
    return stored;
  } catch (error) {
    console.error("Failed to read site settings:", error);
    return {};
  }
}

/** What the owner stored, or the built-in default when they never touched it. */
export function settingOr(
  stored: StoredSettings,
  key: SettingKey,
  fallback: string
): string {
  return stored[key] ?? fallback;
}
