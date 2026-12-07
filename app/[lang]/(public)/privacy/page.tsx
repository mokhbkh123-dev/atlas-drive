import type { Metadata } from "next";

import { pageMetadata } from "@/lib/page-metadata";
import { pageMeta } from "@/i18n/sections/meta";
import { resolveLocale, getDict } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const meta = pageMeta[lang].privacy;
  return pageMetadata({ lang, path: "/privacy", ...meta });
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);

  return (
    <div className="bg-cream">
      <section className="border-b border-line bg-cream-2 py-12 sm:py-16">
        <div className="container-site max-w-3xl">
          <p className="eyebrow">{dict.footer.privacy}</p>
          <h1 className="heading-display mt-4 text-balance text-3xl sm:text-4xl">
            {dict.privacy.title}
          </h1>
          <div className="rule-gold mt-6 max-w-xs" aria-hidden />
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-site max-w-3xl">
          <div className="space-y-8">
            <h2 className="text-balance font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
              {dict.privacy.lead}
            </h2>
            {dict.privacy.intro.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[15px] leading-8 text-muted sm:text-base"
              >
                {paragraph}
              </p>
            ))}
            {dict.privacy.sections.map((section) => (
              <section key={section.title} className="space-y-4">
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={`${section.title}-${idx}`}
                    className="text-[15px] leading-8 text-muted sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
            <div className="space-y-4 border-t border-line pt-6">
              <p className="font-semibold leading-8 text-ink">{dict.privacy.closing[0]}</p>
              <p className="text-[15px] leading-8 text-muted sm:text-base">
                {dict.privacy.closing[1]}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
