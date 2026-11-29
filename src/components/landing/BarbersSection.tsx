import Link from "next/link";
import type { CSSProperties } from "react";

const BARBERS = [
  {
    slug: "thiago",
    index: "01",
    name: "Thiago",
    role: "Dono · Barbeiro",
    photo: "/images/v2/thiago-studio-color.png",
    alt: "Thiago — Dono e Barbeiro da Minimal Barbearia",
    offset: false,
    stagger: 0,
  },
  {
    slug: "gustavo",
    index: "02",
    name: "Gustavo",
    role: "Barbeiro",
    photo: "/images/v2/gustavo-studio-color.png",
    alt: "Gustavo — Barbeiro da Minimal Barbearia",
    offset: true,
    stagger: 2,
  },
];

/** Fold 2 · Profissionais — colour studio portraits, names below the photos. */
export function BarbersSection() {
  return (
    <section className="fold-profissionais" id="profissionais" aria-labelledby="profissionais-title">
      <div className="container">
        <div className="section-head-split" data-reveal suppressHydrationWarning>
          <div>
            <span className="eyebrow">01 · PROFISSIONAIS</span>
            <h2 className="section-h2" id="profissionais-title">
              Quem assume a cadeira.
            </h2>
          </div>
          <p className="lead">Escolha seu barbeiro direto na reserva.</p>
        </div>

        <div className="barbers-diptych">
          {BARBERS.map((b) => (
            <article
              key={b.slug}
              className={`barber-editorial-card${b.offset ? " is-offset" : ""}`}
              data-reveal
              style={{ "--stagger": b.stagger } as CSSProperties}
              suppressHydrationWarning
            >
              <div className="barber-photo-wrap">
                <span className="barber-index-ghost" aria-hidden="true">
                  {b.index}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.photo} alt={b.alt} width={1122} height={1402} loading="lazy" />
              </div>
              <div className="barber-info">
                <div>
                  <span className="barber-role">{b.role}</span>
                  <h3 className="barber-name">{b.name}</h3>
                </div>
                <Link className="cta cta-kinetic" href={`/agendar?barber=${b.slug}`}>
                  <span className="cta-kinetic-viewport">
                    <span className="cta-kinetic-line">Agendar com {b.name}</span>
                    <span className="cta-kinetic-line" aria-hidden="true">
                      Agendar com {b.name}
                    </span>
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
