import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { formatBRL, formatBRLCents, savingPercent, type LandingPackage } from "./packages";

const ICON_SCISSORS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8.6 15.2L16.8 3.1l1.5 1-6.5 10.7zM15.4 15.2L7.2 3.1l-1.5 1 6.5 10.7z" fill="currentColor" />
    <circle cx="6.6" cy="17.6" r="2.7" fill="none" stroke="currentColor" strokeWidth="2.1" />
    <circle cx="17.4" cy="17.6" r="2.7" fill="none" stroke="currentColor" strokeWidth="2.1" />
  </svg>
);

const ICON_CALENDAR = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7.5 3v3.4M16.5 3v3.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <rect x="3.5" y="5" width="17" height="15.5" rx="3.4" fill="currentColor" />
    <rect x="6.6" y="10.6" width="3" height="3" rx=".8" className="ico-cut" />
    <rect x="10.5" y="10.6" width="3" height="3" rx=".8" className="ico-cut" />
    <rect x="14.4" y="10.6" width="3" height="3" rx=".8" className="ico-cut" opacity=".45" />
    <rect x="6.6" y="14.8" width="3" height="3" rx=".8" className="ico-cut" opacity=".45" />
  </svg>
);

const ICON_STORE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 9.2L4.7 4h14.6L21 9.2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" fill="currentColor" />
    <path d="M5 12.8V20h14v-7.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <rect x="10" y="14.6" width="4" height="5.4" rx=".8" fill="currentColor" />
  </svg>
);

const ICON_WALLET = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 7.4V6.6A2.6 2.6 0 0 1 7.6 4H18v3.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <rect x="3.5" y="7.4" width="17" height="12.6" rx="3.2" fill="currentColor" />
    <rect x="14" y="11.6" width="6.5" height="4.2" rx="2.1" className="ico-cut" />
    <circle cx="16.4" cy="13.7" r="1" fill="currentColor" />
  </svg>
);

const ICON_RAZOR = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2.6 13.4L13.2 2.8l3.4 3.4-7.6 7.6z" fill="currentColor" />
    <path d="M9.6 14.4l2-2 8.9 7.1-1.9 1.9z" fill="currentColor" opacity=".55" />
    <circle cx="10.6" cy="13.4" r="1.3" className="ico-cut" />
  </svg>
);

function benefits(pkg: LandingPackage): Array<{ icon: ReactNode; text: string }> {
  const n = pkg.credits;
  const d = pkg.validityDays;
  const booking = { icon: ICON_CALENDAR, text: "Reserva online com crédito" };
  const activation = { icon: ICON_STORE, text: "Ativação na barbearia" };
  switch (pkg.kind) {
    case "corte":
      return [{ icon: ICON_SCISSORS, text: `${n} cortes em ${d} dias` }, booking, activation];
    case "combo":
      return [
        { icon: ICON_SCISSORS, text: `${n} Corte + Barba em ${d} dias` },
        booking,
        { icon: ICON_WALLET, text: "Saldo em Minha Conta" },
      ];
    case "barba":
      return [{ icon: ICON_RAZOR, text: `${n} barbas em ${d} dias` }, booking, activation];
    default:
      return [{ icon: ICON_SCISSORS, text: `${n} × ${pkg.serviceName} em ${d} dias` }, booking, activation];
  }
}

const UNIT_NOUN: Record<LandingPackage["kind"], string> = {
  corte: "por corte",
  combo: "por visita",
  barba: "por barba",
  other: "por crédito",
};

/** Fold 5 · Pacotes 30 dias — white / obsidian flagship / white, hydrated from PostgreSQL. */
export function PackagesSection({ packages }: { packages: LandingPackage[] }) {
  return (
    <section className="fold-pacotes" id="pacotes" data-surface="light" aria-labelledby="pacotes-title">
      <div className="container">
        <div className="section-head-split" data-reveal suppressHydrationWarning>
          <div>
            <span className="eyebrow">04 · MINIMAL CLUB / 30 DIAS</span>
            <h2 className="section-h2" id="pacotes-title">
              Seu estilo.
              <br />
              Em dia, por 30 dias.
            </h2>
          </div>
          <p className="lead">Corte e barba sempre em dia, pagando menos.</p>
        </div>

        <div className="packages-grid">
          {packages.map((pkg, i) => {
            const pct = savingPercent(pkg);
            return (
              <article
                key={pkg.id}
                className={`pkg-card${pkg.featured ? " is-featured" : ""}`}
                data-reveal
                style={{ "--stagger": i } as CSSProperties}
                suppressHydrationWarning
              >
                <div>
                  <div className="pkg-top-row">
                    <span className="pkg-validity">
                      {pkg.validityDays} dias · {pkg.credits} créditos
                    </span>
                    {pkg.featured ? <span className="pkg-badge">MAIS ESCOLHIDO</span> : null}
                  </div>
                  <h3 className="pkg-name">{pkg.name}</h3>
                  {pct > 0 ? (
                    <p className="pkg-original">
                      Valor avulso <del>{formatBRL(pkg.fullPriceCents)}</del>
                    </p>
                  ) : null}
                  <div className="pkg-price-row">
                    <span className="pkg-price tabular">{formatBRL(pkg.priceCents)}</span>
                    <span className="pkg-period">/ {pkg.validityDays} dias</span>
                  </div>
                  {pct > 0 ? (
                    <p className="pkg-saving tabular">
                      -{pct}% · Economize {formatBRL(pkg.fullPriceCents - pkg.priceCents)}
                    </p>
                  ) : null}
                  <p className="pkg-unit tabular">
                    {formatBRLCents(Math.round(pkg.priceCents / pkg.credits))} {UNIT_NOUN[pkg.kind]}
                  </p>
                  <ul className="pkg-list">
                    {benefits(pkg).map((b) => (
                      <li key={b.text}>
                        <span className="pkg-ico">{b.icon}</span>
                        <span>{b.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link className={`cta ${pkg.featured ? "cta-chrome-primary" : "cta-editorial"}`} href="/agendar">
                  Quero este pacote
                </Link>
              </article>
            );
          })}
        </div>

        {/* Compact editorial strip: Promoção Seg–Qua (8% a 20% OFF) */}
        <div className="promo-strip" data-reveal suppressHydrationWarning>
          <div className="promo-copy">
            <span className="promo-tag">Promoção automática · Seg a Qua</span>
            <h3 className="promo-title">8% a 20% OFF de Seg a Qua nos 5 principais serviços.</h3>
            <p className="promo-desc">Automático no agendamento. Qui–Sáb: valor padrão.</p>
          </div>
          <Link className="cta cta-chrome-primary" href="/agendar">
            Agendar com desconto
          </Link>
        </div>
      </div>
    </section>
  );
}
