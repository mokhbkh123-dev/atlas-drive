import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";

import { getDict, type Locale } from "@/i18n";
import { DESTINATION_UI } from "@/lib/destination-guides";
import { readSettings, settingOr } from "@/lib/settings";
import { getOwnerWhatsAppNumber } from "@/lib/whatsapp";

/** Compact wordmark used in the first footer row. */
function BrandLogo({ lang }: { lang: Locale }) {
  return (
    <Link href={`/${lang}`} aria-label="Number Cars" className="inline-flex shrink-0 items-center">
      <img
        src="/brand/number-cars-logo.png"
        alt="Number Cars"
        width={2172}
        height={724}
        decoding="async"
        className="h-[38px] w-auto max-w-none"
      />
    </Link>
  );
}

/**
 * Public footer: two compact rows on a deep green band. Row one carries the
 * wordmark, main navigation and actions; row two the contact details, legal
 * links and copyright.
 */
export default async function Footer({ lang }: { lang: Locale }) {
  const dict = getDict(lang);

  const navLinks = [
    { label: dict.footer.home, href: `/${lang}` },
    { label: dict.footer.cars, href: `/${lang}/cars` },
    { label: dict.navbar.destinations, href: `/${lang}/destinations` },
    { label: DESTINATION_UI[lang].surfCta, href: `/${lang}/destinations/surf` },
    { label: dict.footer.about, href: `/${lang}/about` },
    { label: dict.footer.contactLink, href: `/${lang}/contact` },
  ];

  const legalLinks = [
    { label: dict.footer.faq, href: `/${lang}/faq` },
    { label: dict.footer.terms, href: `/${lang}/terms` },
    { label: dict.footer.privacy, href: `/${lang}/privacy` },
  ];

  const whatsappNumber = await getOwnerWhatsAppNumber();
  // A value the owner set in /admin/settings replaces the built-in wording.
  const settings = await readSettings();
  const contactEmail = settingOr(settings, "contact_email", "");
  const contactHours = settingOr(settings, "contact_hours", dict.contact.hoursValue);
  const contactAddress = settingOr(settings, "contact_address", dict.footer.address);

  return (
    <footer className="bg-footer-bg text-white">
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-footer-gold/45 to-transparent"
        aria-hidden
      />

      <div className="container-site">
        {/* Row 1 — identity, navigation and actions. */}
        <div className="flex flex-col gap-4 py-4 sm:py-5 md:flex-row md:items-center md:justify-between md:gap-6">
          <BrandLogo lang={lang} />

          <nav
            aria-label={dict.footer.navigation}
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[11.5px] font-medium text-footer-muted transition-colors duration-200 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${lang}/booking`}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-footer-gold px-4 text-[11.5px] font-bold uppercase tracking-[0.05em] text-footer-bg transition-colors duration-200 hover:bg-footer-gold-hover"
            >
              {dict.navbar.book}
            </Link>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-footer-line px-3.5 text-[11.5px] font-semibold text-footer-muted transition-colors duration-200 hover:border-footer-gold hover:text-footer-gold"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        {/* Row 2 — description, contact, copyright and legal links. */}
        <div className="flex flex-col gap-3 border-t border-footer-line py-3.5 text-[11px] leading-5 text-footer-muted sm:py-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-6">
          <p className="max-w-xs">{dict.footer.tagline}</p>

          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <li className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-footer-gold" aria-hidden />
              {contactAddress}
            </li>
            <li>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-footer-gold"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-footer-gold" aria-hidden />
                  {contactEmail}
                </a>
              ) : (
                <Link
                  href={`/${lang}/contact`}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-footer-gold"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-footer-gold" aria-hidden />
                  {dict.navbar.contact}
                </Link>
              )}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-footer-gold" aria-hidden />
              {contactHours}
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="text-white/45">
              &copy; {new Date().getFullYear()} Number Cars. {dict.footer.rights}
            </span>
            <span className="hidden h-3 w-px bg-footer-line sm:block" aria-hidden />
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors duration-200 hover:text-footer-gold"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
