import { MapPin, ShieldCheck, Wallet, Zap, type LucideIcon } from "lucide-react";

const icons: LucideIcon[] = [ShieldCheck, Wallet, MapPin, Zap];

export default function AdvantagesSection({
  eyebrow,
  title,
  subtitle,
  items,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  items: { title: string; desc: string }[];
}) {
  return (
    <section className="advantages-section" aria-labelledby="advantages-title">
      <div className="advantages-shell">
        <p className="advantages-eyebrow">{eyebrow}</p>
        <h2 id="advantages-title" className="advantages-title">
          {title}
        </h2>
        <p className="advantages-subtitle">{subtitle}</p>

        <div className="advantages-grid">
          {items.map((item, index) => {
            const Icon = icons[index] ?? ShieldCheck;
            return (
              <article key={item.title} className="advantage-card">
                <span className="advantage-icon-ring">
                  <Icon aria-hidden strokeWidth={1.85} />
                </span>
                <span className="advantage-divider" aria-hidden />
                <div className="advantage-body">
                  <h3 className="advantage-title">{item.title}</h3>
                  <p className="advantage-desc">{item.desc}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
