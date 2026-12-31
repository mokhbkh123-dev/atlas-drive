import type { Metadata } from "next";
import { Noto_Sans_Arabic, Poppins } from "next/font/google";

const poppins = Poppins({
  variable: "--font-qr-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-qr-arabic",
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NumberCars — Digital card",
  description:
    "Your digital business card: book a car, call us, WhatsApp and explore Morocco with NumberCars.",
};

/**
 * Standalone layout for the /qr digital card — deliberately kept out of the
 * [lang] shell: this page never imports the site chrome, its colors come from
 * the published Smart QR configuration.
 */
export default function QrLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${poppins.variable} ${notoArabic.variable}`}>{children}</div>;
}
