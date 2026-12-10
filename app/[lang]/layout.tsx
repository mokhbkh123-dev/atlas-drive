import type { Metadata } from "next";
import { Noto_Sans_Arabic, Poppins } from "next/font/google";
import "../globals.css";
import InlineScript from "@/components/InlineScript";
import LocaleMemory from "@/components/LocaleMemory";
import { PublicCurrencyProvider } from "@/components/PublicCurrency";
import ThemeRestore from "@/components/ThemeRestore";
import { defaultLocale, dirOf, getDict, hasLocale, locales } from "@/i18n";

// Decides day/night before the first paint: a saved choice wins, otherwise the
// OS preference. Kept in sync with components/ThemeToggle.tsx.
const THEME_SCRIPT = `(function(){try{var k="atlas-theme";var s=localStorage.getItem(k);var d=s==="dark"||(!s&&window.matchMedia("(prefers-color-scheme: dark)").matches);var c=document.documentElement.classList;d?c.add("dark"):c.remove("dark")}catch(e){}})();`;

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDict(lang);
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  return {
    metadataBase: new URL(baseUrl),
    title: dict.meta.title,
    description: dict.meta.description,
    openGraph: {
      siteName: "Number Cars",
      locale: lang === "ar" ? "ar_MA" : lang === "en" ? "en_US" : "fr_FR",
      type: "website",
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  // An unsupported [lang] renders the shell; the page itself responds 404.
  const locale = hasLocale(lang) ? lang : defaultLocale;

  return (
    <html
      lang={locale}
      dir={dirOf[locale]}
      // Tells Next to skip smooth scrolling during route transitions.
      data-scroll-behavior="smooth"
      // The script in <head> writes class="dark" before hydration sees the DOM.
      suppressHydrationWarning
      className={`${poppins.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeRestore />
        <LocaleMemory locale={locale} />
        <PublicCurrencyProvider>{children}</PublicCurrencyProvider>
      </body>
    </html>
  );
}
