import type { Metadata } from "next";
import { Inter } from "next/font/google";

import AdminShell from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/ui";
import { ensureDailyNotifications } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { getDict, resolveLocale } from "@/i18n";

// Spec §3: Inter (or similar) for the administration interface.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

/**
 * Admin panel shell. Auth-sensitive pages must stay dynamic — static
 * prerendering would bypass the session check entirely.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const lang = await resolveLocale(params);
  return {
    title: getDict(lang).adminLayout.meta.title,
    // Spec §14: nothing inside the panel may reach a search index, whatever
    // session the crawler happens to present.
    robots: { index: false, follow: false },
  };
}

export default async function PanelLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);
  const user = await requireUser(lang); // redirects to /admin/login

  // Lazy operational reminders (upcoming pickups/returns, overdue…).
  await ensureDailyNotifications();
  const [unread, pendingBookings, unreadMessages] = await Promise.all([
    prisma.notification.count({ where: { readAt: null } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.message.count({ where: { readAt: null, archivedAt: null } }),
  ]);

  return (
    <div className={`${inter.variable} font-inter min-h-screen bg-admin-bg text-admin-ink`}>
      <ToastProvider>
        <AdminShell
          lang={lang}
          user={{ name: user.name, email: user.email, role: user.role }}
          unread={unread}
          pendingBookings={pendingBookings}
          unreadMessages={unreadMessages}
        >
          {children}
        </AdminShell>
      </ToastProvider>
    </div>
  );
}
