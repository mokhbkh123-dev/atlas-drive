import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import NotificationSettingsForm from "./NotificationSettingsForm";
import useSWR from "swr";

export const dynamic = "force-dynamic";

interface WhatsAppLog {
  id: string;
  bookingId: string;
  kind: "departure" | "return";
  eventDay: string;
  recipient: string;
  status: string; // SENT | DELIVERED | READ | FAILED | SKIPPED
  wamid?: string;
  error?: string;
  sentAt: string;
  createdAt: string;
}

export default async function AdminNotificationsSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "notifications");

  // Fetch WhatsApp history logs
  const { data: history, error: historyError, mutate } = useSWR<WhatsAppLog[]>(
    `/api/admin/notifications/whatsapp-history?limit=50`,
    (url) => fetch(url).then((r) => r.json())
  );

  const t = dict.admin.notifications;
  const wht = dict.admin.notifications.whatsappHistory;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-admin-ink">{t.settingsTitle}</h1>
      </div>

      {/* Settings form */}
      <div className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="text-sm font-semibold text-admin-ink">{t.recipientTitle}</h2>
        <NotificationSettingsForm lang={lang} />
      </div>

      {/* WhatsApp history */}
      <section className="rounded-xl border border-admin-line bg-admin-surface p-5">
        <h2 className="text-lg font-semibold text-admin-ink">{wht.title}</h2>
        {history && history.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-admin-line">
                  <th className="p-2 text-xs font-medium text-admin-muted">{wht.tableHeaders.date}</th>
                  <th className="p-2 text-xs font-medium text-admin-muted">{wht.tableHeaders.kind}</th>
                  <th className="p-2 text-xs font-medium text-admin-muted">{wht.tableHeaders.recipient}</th>
                  <th className="p-2 text-xs font-medium text-admin-muted">{wht.tableHeaders.status}</th>
                  <th className="p-2 text-xs font-medium text-admin-muted">{wht.tableHeaders.actions}</th>
                </tr>
              </thead>
              <tbody>
                {history.map((log) => (
                  <tr key={log.id} className="border-b border-admin-line hover:bg-admin-bg">
                    <td className="p-2 text-xs">{new Date(log.sentAt).toLocaleString("fr-FR", { timeZone: "Africa/Casablanca" })}</td>
                    <td className="p-2 text-xs">
                      {log.kind === "departure" ? wht.types.whatsapp_departure_sent : wht.types.whatsapp_return_sent}
                    </td>
                    <td className="p-2 text-xs">{log.recipient}</td>
                    <td className="p-2 text-xs">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        log.status === "DELIVERED" || log.status === "READ"
                          ? "bg-admin-success/20 text-admin-success"
                          : log.status === "FAILED"
                          ? "bg-admin-danger/20 text-admin-danger"
                          : "bg-admin-muted/20 text-admin-muted"
                      }`}>{wht.statusLabels[log.status] || log.status}</span>
                    </td>
                    <td className="p-2 text-xs">
                      {log.wamid && (
                        <a
                          href={`https://wa.me/${log.recipient.replace(/\D/g, "")}?text=Rapport%20d'envoi%20WhatsApp%20ID%20${log.wamid}`}
                          target="_blank"
                          rel="noopener"
                          className="text-admin-link hover:underline"
                        >
                          {wht.actions.view}
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-admin-muted">{historyError ? wht.empty : wht.empty}</p>
        ))}
      </section>
    </div>
  );
}