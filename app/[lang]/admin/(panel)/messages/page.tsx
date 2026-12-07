import Link from "next/link";
import { Archive, Inbox, MailOpen } from "lucide-react";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireModule } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";
import { PageHeader } from "@/components/admin/ui";
import MessagesInbox from "@/components/admin/messages/MessagesInbox";

export const dynamic = "force-dynamic";

const FILTERS = ["all", "unread", "archived"] as const;
type Filter = (typeof FILTERS)[number];

export default async function AdminMessagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);
  await requireModule(lang, "messages");
  const t = dict.messages;

  const raw = await searchParams;
  const rawFilter = Array.isArray(raw.filter) ? raw.filter[0] : raw.filter;
  const filter: Filter = FILTERS.includes(rawFilter as Filter) ? (rawFilter as Filter) : "all";
  const rawQ = Array.isArray(raw.q) ? raw.q[0] : raw.q;
  const q = (rawQ ?? "").trim().slice(0, 120);

  const where: Prisma.MessageWhereInput = {};
  if (filter === "unread") {
    where.readAt = null;
    where.archivedAt = null;
  } else if (filter === "archived") {
    where.archivedAt = { not: null };
  } else {
    where.archivedAt = null;
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
      { subject: { contains: q } },
    ];
  }

  const [messages, unread, archived] = await Promise.all([
    prisma.message.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.message.count({ where: { readAt: null, archivedAt: null } }),
    prisma.message.count({ where: { archivedAt: { not: null } } }),
  ]);

  const counts: Record<Filter, number> = {
    all: unread + (await prisma.message.count({ where: { archivedAt: null, readAt: { not: null } } })),
    unread,
    archived,
  };

  const hrefFor = (value: Filter) => {
    const search = new URLSearchParams();
    if (value !== "all") search.set("filter", value);
    if (q) search.set("q", q);
    const suffix = search.toString();
    return `/${lang}/admin/messages${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t.title} description={t.subtitle} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((value) => {
            const Icon = value === "unread" ? MailOpen : value === "archived" ? Archive : Inbox;
            const active = value === filter;
            return (
              <Link
                key={value}
                href={hrefFor(value)}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex items-center gap-1.5 rounded-lg bg-admin-ink px-3 py-1.5 text-[11px] font-semibold text-admin-surface"
                    : "inline-flex items-center gap-1.5 rounded-lg border border-admin-line bg-admin-surface px-3 py-1.5 text-[11px] font-medium text-admin-muted transition-colors hover:text-admin-ink"
                }
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {t.filters[value]}
                <span className={active ? "opacity-70" : "text-admin-muted-2"}>({counts[value]})</span>
              </Link>
            );
          })}
        </div>

        <form action={`/${lang}/admin/messages`} className="ms-auto flex items-center gap-1.5">
          {filter !== "all" ? <input type="hidden" name="filter" value={filter} /> : null}
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.filters.search}
            aria-label={t.filters.search}
            className="h-8 w-48 rounded-lg border border-admin-border-strong bg-admin-surface px-3 text-xs text-admin-ink placeholder:text-admin-muted-2 focus:border-admin-gold-dark focus:outline-none focus:ring-2 focus:ring-admin-gold-dark"
          />
          <button
            type="submit"
            className="h-8 rounded-lg border border-admin-border-strong bg-admin-surface px-3 text-[11px] font-medium text-admin-ink transition-colors hover:bg-admin-bg"
          >
            {t.filters.apply}
          </button>
          {q ? (
            <Link
              href={filter === "all" ? `/${lang}/admin/messages` : `/${lang}/admin/messages?filter=${filter}`}
              className="h-8 rounded-lg px-2 text-[11px] font-medium leading-8 text-admin-muted transition-colors hover:text-admin-ink"
            >
              {t.filters.reset}
            </Link>
          ) : null}
        </form>
      </div>

      <MessagesInbox
        lang={lang}
        messages={messages.map((message) => ({
          id: message.id,
          name: message.name,
          email: message.email,
          phone: message.phone,
          subject: message.subject,
          body: message.body,
          readAt: message.readAt ? message.readAt.toISOString() : null,
          archivedAt: message.archivedAt ? message.archivedAt.toISOString() : null,
          createdAt: message.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
