import type { Metadata } from "next";

import { pageMetadata } from "@/lib/page-metadata";
import { pageMeta } from "@/i18n/sections/meta";
import { resolveLocale, getDict } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await resolveLocale(params);
  const meta = pageMeta[lang].terms;
  return pageMetadata({ lang, path: "/terms", ...meta });
}

export default async function TermsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await resolveLocale(params);
  const dict = getDict(lang);

  return (
    <div className="bg-cream">
      <section className="border-b border-line bg-cream-2 py-12 sm:py-16">
        <div className="container-site max-w-3xl">
          <p className="eyebrow">{dict.footer.terms}</p>
          <h1 className="heading-display mt-4 text-balance text-3xl sm:text-4xl">
            {dict.terms.title}
          </h1>
          <div className="rule-gold mt-6 max-w-xs" aria-hidden />
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="container-site max-w-3xl">
          <div className="space-y-8">
            <p className="text-[15px] leading-8 text-muted sm:text-base">
              {dict.terms.intro}
            </p>
            {dict.terms.sections.map((section) => (
              <section key={section.title} className="space-y-4">
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  {section.title}
                </h2>
                {section.paragraphs?.map((paragraph, idx) => (
                  <p
                    key={`${section.title}-${idx}`}
                    className="text-[15px] leading-8 text-muted sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.items && (
                  <ul className="list-disc space-y-2 ps-5 text-[15px] leading-8 text-muted marker:text-bronze-dark sm:text-base">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            <div className="space-y-1 border-t border-line pt-6">
              {dict.terms.closing.map((line) => (
                <p key={line} className="font-semibold text-ink">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
