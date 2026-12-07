"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  Mail,
  MailOpen,
  Phone,
  Reply,
  User,
} from "lucide-react";

import { Badge, Button, Card, EmptyState } from "@/components/admin/ui";
import { getDict, type Locale } from "@/i18n";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/components/admin/ui/utils";

export type MessageItem = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  body: string;
  readAt: string | null;
  archivedAt: string | null;
  createdAt: string;
};

export default function MessagesInbox({
  lang,
  messages,
}: {
  lang: Locale;
  messages: MessageItem[];
}) {
  const dict = getDict(lang);
  const t = dict.messages;
  const router = useRouter();

  const [selectedId, setSelectedId] = useState<string | null>(messages[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = messages.find((message) => message.id === selectedId) ?? null;

  async function patch(id: string, payload: { read?: boolean; archived?: boolean }) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setError(t.detail.error);
        return;
      }
      router.refresh();
    } catch {
      setError(t.detail.error);
    } finally {
      setBusy(false);
    }
  }

  function select(message: MessageItem) {
    setSelectedId(message.id);
    if (!message.readAt) void patch(message.id, { read: true });
  }

  if (messages.length === 0) {
    return (
      <Card className="p-6">
        <EmptyState icon={Mail} title={t.empty.title} description={t.empty.description} />
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)]">
        <ul className="max-h-[calc(100vh-280px)] divide-y divide-admin-line/70 overflow-y-auto border-b border-admin-line lg:border-b-0 lg:border-e">
          {messages.map((message) => {
            const active = message.id === selectedId;
            const unread = !message.readAt;
            return (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => select(message)}
                  className={cn(
                    "flex w-full flex-col gap-1 px-4 py-3 text-start transition-colors",
                    active ? "bg-admin-gold/10" : "hover:bg-admin-bg/70"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {unread ? (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-admin-gold" aria-hidden />
                    ) : null}
                    <span
                      className={cn(
                        "truncate text-[13px]",
                        unread ? "font-semibold text-admin-ink" : "font-medium text-admin-ink/80"
                      )}
                    >
                      {message.name}
                    </span>
                    <span className="ms-auto shrink-0 text-[10.5px] text-admin-muted-2">
                      {formatDateTime(message.createdAt, lang)}
                    </span>
                  </span>
                  <span className="truncate text-xs text-admin-muted">{message.subject}</span>
                  <span className="truncate text-[11px] text-admin-muted-2">
                    {message.email}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {selected ? (
          <div className="flex min-h-[420px] flex-col p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-admin-ink">{selected.subject}</h2>
                  {selected.readAt ? null : <Badge tone="warning">{t.unreadBadge}</Badge>}
                  {selected.archivedAt ? <Badge tone="neutral">{t.archivedBadge}</Badge> : null}
                </div>
                <p className="mt-1 text-xs text-admin-muted">
                  {t.detail.received} {formatDateTime(selected.createdAt, lang)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => patch(selected.id, { read: !selected.readAt })}
                >
                  {selected.readAt ? (
                    <Mail className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    <MailOpen className="h-3.5 w-3.5" aria-hidden />
                  )}
                  {selected.readAt ? t.detail.markUnread : t.detail.markRead}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={busy}
                  onClick={() => patch(selected.id, { archived: !selected.archivedAt })}
                >
                  {selected.archivedAt ? (
                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    <Archive className="h-3.5 w-3.5" aria-hidden />
                  )}
                  {selected.archivedAt ? t.detail.unarchive : t.detail.archive}
                </Button>
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-admin-gold to-admin-gold-dark px-3 text-xs font-medium text-admin-on-gold transition-colors hover:from-admin-gold-dark hover:to-admin-gold"
                >
                  <Reply className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden />
                  {t.detail.reply}
                </a>
              </div>
            </div>

            {error ? (
              <p role="alert" className="mt-3 text-xs font-medium text-admin-danger-ink">
                {error}
              </p>
            ) : null}

            <dl className="mt-4 grid gap-2 rounded-lg border border-admin-line bg-admin-bg/60 px-3 py-2.5 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <User className="h-3.5 w-3.5 text-admin-muted" aria-hidden />
                <dt className="sr-only">{t.detail.from}</dt>
                <dd className="truncate text-admin-ink">{selected.name}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-admin-muted" aria-hidden />
                <dd className="truncate">
                  <a href={`mailto:${selected.email}`} className="text-admin-gold-ink hover:underline">
                    {selected.email}
                  </a>
                </dd>
              </div>
              {selected.phone ? (
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-admin-muted" aria-hidden />
                  <dd className="truncate text-admin-ink" dir="ltr">
                    {selected.phone}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-4 whitespace-pre-line text-sm leading-7 text-admin-ink">
              {selected.body}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[420px] items-center justify-center p-6 text-sm text-admin-muted">
            {t.detail.select}
          </div>
        )}
      </div>
    </Card>
  );
}
