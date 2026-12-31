import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import NotificationSettingsForm from "./NotificationSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "notifications");

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-admin-ink">{dict.admin.notifications.settingsTitle}</h1>
      </div>

      <NotificationSettingsForm lang={lang} />
    </div>
  );
}