import "@/components/HomeTop.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { resolveLocale } from "@/i18n";

// Public pages read live data (fleet, availability, settings). Render every
// request against the database so admin edits are visible on the next refresh,
// without waiting for a redeploy or an ISR revalidation.
export const dynamic = "force-dynamic";

/** Public website shell: cream theme, forest green navbar and footer. */
export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = await resolveLocale(params);

  return (
    <div className="public-site flex min-h-full flex-col overflow-x-clip bg-cream text-ink">
      <Navbar lang={lang} />
      <main className="flex-1">{children}</main>
      <Footer lang={lang} />
    </div>
  );
}
