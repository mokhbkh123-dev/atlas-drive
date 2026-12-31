"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BellRing,
  CalendarDays,
  Car,
  ChevronDown,
  CreditCard,
  Crown,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  ReceiptText,
  Settings,
  Users,
  UserCog,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import AdminLanguageSwitcher from "./LanguageSwitcher";
import AdminThemeToggle from "./AdminThemeToggle";
import { AdminCurrencySwitcher } from "./Currency";
import NotificationsBell from "./NotificationsBell";
import GlobalSearch from "./GlobalSearch";
import Dropdown, { DropdownItem } from "./ui/dropdown";
import { modulesFor } from "@/lib/access";
import { displayAccountEmail, displayAccountName } from "@/lib/identity";
import { getDict, type Locale } from "@/i18n";
import type { UserRole } from "@prisma/client";
import { cn } from "./ui/utils";

type ShellUser = { name: string; email: string; role: UserRole };

const COLLAPSE_KEY = "atlas-admin-sidebar-collapsed";

/** Sidebar entries; each key resolves to `adminLayout.nav` in the visitor's language. */
type NavKey =
  | "dashboard"
  | "reservations"
  | "calendar"
  | "fleet"
  | "customers"
  | "contracts"
  | "invoices"
  | "payments"
  | "finances"
  | "reports"
  | "smartQr"
  | "locations"
  | "staff"
  | "settings"
  | "notifications";

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "A"
  );
}

const ATLAS_NAV: { key: NavKey; href: string; icon: LucideIcon }[] = [
  { key: "dashboard", href: "/admin", icon: LayoutDashboard },
  { key: "reservations", href: "/admin/bookings", icon: CalendarDays },
  { key: "calendar", href: "/admin/calendar", icon: CalendarDays },
  { key: "fleet", href: "/admin/cars", icon: Car },
  { key: "customers", href: "/admin/customers", icon: Users },
  { key: "contracts", href: "/admin/contracts", icon: FileText },
  { key: "invoices", href: "/admin/invoices", icon: ReceiptText },
  { key: "payments", href: "/admin/payments", icon: CreditCard },
  { key: "finances", href: "/admin/finances", icon: Wallet },
  { key: "reports", href: "/admin/reports", icon: BarChart3 },
  { key: "smartQr", href: "/admin/smart-qr", icon: QrCode },
  { key: "locations", href: "/admin/locations", icon: MapPin },
  { key: "staff", href: "/admin/staff", icon: UserCog },
  { key: "settings", href: "/admin/settings", icon: Settings },
  { key: "notifications", href: "/admin/notifications", icon: BellRing },
];

function BrandLogo({ className }: { className?: string }) {
  return (
    <img
      src="/brand/number-cars-logo.png"
      alt="Number Cars"
      width={2172}
      height={724}
      decoding="async"
      className={className}
    />
  );
}

export default function AdminShell({
  lang,
  user,
  unread,
  pendingBookings,
  unreadMessages,
  children,
}: {
  lang: Locale;
  user: ShellUser;
  unread: number;
  pendingBookings: number;
  unreadMessages: number;
  children: React.ReactNode;
}) {
  const dict = getDict(lang);
  const t = dict.adminLayout;
  const accountName = displayAccountName(user.name);
  const accountEmail = displayAccountEmail(user.email, t.profile.historicalEmail);
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot read of the persisted preference after hydration
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      // private mode — ignore
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((v) => {
      const next = !v;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  // Close the mobile drawer on navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- route change is the external event that closes the drawer
  useEffect(() => setMobileOpen(false), [pathname]);

  const allowed = modulesFor(user.role);

  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === `/${lang}/admin` || pathname === `/${lang}/admin/`;
    return pathname === `/${lang}${href}` || pathname.startsWith(`/${lang}${href}/`);
  }

  async function logout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push(`/${lang}/admin/login`);
    router.refresh();
  }

  const sidebarNav = (
    <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-2 [@media(max-height:780px)]:pb-1 [@media(max-height:780px)]:pt-1" aria-label={t.sidebar.navLabel}>
      <ul className="space-y-0.5">
        {ATLAS_NAV.filter((item) => allowed.includes(item.key)).map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          const label = t.nav[item.key];
          const badge = item.key === "reservations" && pendingBookings > 0 ? pendingBookings : 0;
          return (
            <li key={item.key}>
              <Link
                href={`/${lang}${item.href}`}
                aria-current={active ? "page" : undefined}
                title={label}
                className={cn(
                  "group relative flex h-[40px] items-center gap-2.5 rounded-[10px] px-3 text-[13px] font-medium transition-all duration-200",
                  collapsed && "justify-center px-2",
                  active
                    ? "bg-[linear-gradient(90deg,#f7d97d_0%,#e6b94e_55%,#d4a11f_100%)] text-[#17191c] shadow-[0_6px_18px_-8px_rgba(212,161,31,0.8)]"
                    : "text-white/80 hover:bg-white/[0.07] hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    active ? "text-admin-on-gold" : "text-admin-gold group-hover:text-admin-gold-light"
                  )}
                  aria-hidden
                />
                {!collapsed ? (
                  <>
                    <span className="truncate">{label}</span>
                    {badge > 0 ? (
                      <span
                        className={cn(
                          "ms-auto rounded-full px-2 py-0.5 text-[11px] font-bold",
                          active ? "bg-black/15 text-admin-on-gold" : "bg-admin-gold text-admin-on-gold"
                        )}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const sidebarInner = (
    <>
      <div className={cn("flex flex-col px-5 pb-4 pt-6", collapsed && "items-center px-2")}>
        <BrandLogo className={cn("mx-auto", collapsed ? "h-8 w-auto" : "h-12 w-auto")} />
        {!collapsed ? (
          <>
            <p className="mt-2 text-center text-[11.5px] font-medium text-white/70">
              Location de voitures
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(90deg,#f7d97d,#d9a62a)] px-4 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#17191c] shadow-[0_6px_16px_-8px_rgba(212,161,31,0.9)]">
              <Crown className="h-3.5 w-3.5" aria-hidden />
              {t.panelBadge}
            </span>
          </>
        ) : null}
      </div>
      {sidebarNav}
      {!collapsed ? (
        <div className="relative mt-auto hidden h-[clamp(0px,calc(100vh-740px),252px)] shrink-0 overflow-hidden [@media(min-height:781px)]:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/admin/sidebar-duster.png"
            alt=""
            className="h-full w-full object-cover object-center opacity-95"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#151719_0%,rgba(21,23,25,0)_32%,rgba(21,23,25,0.08)_70%,rgba(21,23,25,0.7)_100%)]" />
        </div>
      ) : null}
    </>
  );

  const getPageTitle = () => {
    if (pathname.startsWith(`/${lang}/admin/messages`)) return t.nav.messages;
    const entry = ATLAS_NAV.find((item) => isActive(item.href));
    if (entry && allowed.includes(entry.key)) return t.nav[entry.key];
    return t.nav.dashboard;
  };

  return (
    <div className="flex min-h-screen bg-admin-bg text-admin-ink">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-40 hidden flex-col bg-admin-navy border-e border-white/5 transition-[width] duration-200 lg:flex print:hidden",
          collapsed ? "w-[76px]" : "w-[220px]"
        )}
      >
        {sidebarInner}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 opacity-100 transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 start-0 flex w-[220px] flex-col bg-admin-navy shadow-2xl">
            <button
              type="button"
              aria-label={t.sidebar.closeMenu}
              onClick={() => setMobileOpen(false)}
              className="absolute end-3 top-4 rounded-lg p-1.5 text-white/60 hover:bg-admin-surface/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            {sidebarInner}
          </div>
        </div>
      ) : null}

      {/* Workspace */}
      <div
        className={cn(
          "flex min-h-screen min-w-0 flex-1 flex-col transition-[margin] duration-200 print:ms-0",
          collapsed ? "lg:ms-[76px]" : "lg:ms-[220px]"
        )}
      >
        <header className="sticky top-0 z-30 border-b border-admin-line bg-admin-surface print:hidden">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              aria-label={mobileOpen ? t.sidebar.closeMenu : t.sidebar.openMenu}
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
              ) : (
                <PanelLeftClose className="h-5 w-5 rtl:-scale-x-100" aria-hidden />
              )}
            </button>

            <span className="min-w-0 truncate text-[18px] font-bold tracking-tight text-admin-ink">
              {getPageTitle()}
            </span>

            <div className="hidden min-w-0 flex-1 justify-center px-2 xl:flex">
              <div className="w-full max-w-[560px]">
                <GlobalSearch lang={lang} />
              </div>
            </div>

            <div className="ms-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
              <NotificationsBell lang={lang} initialUnread={unread} />

              <Link
                href={`/${lang}/admin/messages`}
                aria-label={t.messages.label}
                title={t.messages.label}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-bg hover:text-admin-ink"
              >
                <Mail className="h-[18px] w-[18px]" aria-hidden />
                {unreadMessages > 0 ? (
                  <span className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-admin-danger px-1 text-[10px] font-bold text-admin-on-danger">
                    {unreadMessages > 9 ? "9+" : unreadMessages}
                  </span>
                ) : null}
              </Link>

              <div className="hidden sm:block">
                <AdminLanguageSwitcher lang={lang} />
              </div>

              <AdminCurrencySwitcher label={dict.common.changeCurrency} />

              <AdminThemeToggle lang={lang} />

              <Dropdown
                label={t.profile.label}
                panelClassName="w-60"
                trigger={({ onClick, ...attrs }) => (
                  <button
                    type="button"
                    aria-label={t.profile.label}
                    onClick={onClick}
                    {...attrs}
                    className="ms-1 flex items-center gap-2 rounded-full py-1 ps-1 pe-1.5 transition-colors hover:bg-admin-bg"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f2cf8a,#c58a16)] text-[11px] font-extrabold text-admin-on-gold ring-2 ring-admin-line">
                      {initials(accountName)}
                    </span>
                    <span className="hidden flex-col items-start leading-tight xl:flex">
                      <span className="text-[12.5px] font-semibold text-admin-ink">{accountName}</span>
                      <span className="text-[10.5px] text-admin-muted">{t.roles[user.role]}</span>
                    </span>
                    <ChevronDown className="hidden h-3.5 w-3.5 text-admin-muted xl:block" aria-hidden />
                  </button>
                )}
              >
                {(close) => (
                  <>
                    <div className="border-b border-admin-line px-3.5 py-2.5">
                      <p className="truncate text-xs font-semibold text-admin-ink">{accountName}</p>
                      <p className="truncate text-[11px] text-admin-muted">{accountEmail}</p>
                    </div>
                    <DropdownItem href={`/${lang}/admin/settings`} icon={Settings} onClick={close}>
                      {t.profile.settings}
                    </DropdownItem>
                    <DropdownItem href={`/${lang}`} icon={Globe} onClick={close}>
                      {t.profile.viewSite}
                    </DropdownItem>
                    <DropdownItem
                      icon={LogOut}
                      onClick={() => {
                        close();
                        logout();
                      }}
                    >
                      {t.profile.logout}
                    </DropdownItem>
                  </>
                )}
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-[clamp(14px,1.28vw,20px)] print:p-0">{children}</main>
      </div>
    </div>
  );
}
