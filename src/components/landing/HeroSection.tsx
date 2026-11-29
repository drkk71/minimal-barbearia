import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { BarberPole3D } from "./BarberPole3D";

const MARQUEE = [
  "MINIMAL BARBEARIA",
  "NOTA 5.0 APPBARBER",
  "PROMO SEG A QUA até 20% OFF",
  "PACOTES DE 30 DIAS",
  "ESTRUTURA CLIMATIZADA",
  "CENTRO DE PERDÕES · MG",
];

/** Fold 1 · Hero Branco Galeria (#F9F9F7) with the 3D chrome barber pole. */
export function HeroSection() {
  return (
    <section className="fold-hero" data-surface="light" id="hero" aria-labelledby="hero-title" suppressHydrationWarning>
      <div className="hero-radial-stage-light" aria-hidden="true" />
      <div className="hero-hollow-bg" aria-hidden="true">
        MINIMAL
      </div>

      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">PERDÕES · MG · RUA FERNÃO DIAS, 308A</span>

          <h1 className="hero-h1" id="hero-title">
            <span className="line-mask">
              <span style={{ "--line-i": 0 } as CSSProperties}>Corte preciso.</span>
            </span>
            <span className="line-mask">
              <span style={{ "--line-i": 1 } as CSSProperties}>
                Estética <em>minimal.</em>
              </span>
            </span>
          </h1>

          <p className="hero-lead">Sua barbearia no centro de Perdões. Escolha o corte, o profissional e o seu horário.</p>

          <div className="hero-ctas">
            <Link className="cta cta-chrome-primary" data-magnetic href="/agendar">
              Agendar meu horário
            </Link>
            <a className="cta cta-glass" href="#pacotes">
              Ver pacotes
            </a>
          </div>

          <div className="hero-proof" aria-label="Informações rápidas da barbearia">
            <span className="proof-item">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z" />
              </svg>
              <strong>5.0</strong> no AppBarber
            </span>
            <span className="proof-dot" aria-hidden="true" />
            <span className="proof-item">
              Seg–Qua <strong>até 20% OFF</strong>
            </span>
            <span className="proof-dot" aria-hidden="true" />
            <span className="proof-item tabular">Seg–Sáb</span>
          </div>
        </div>

        <BarberPole3D />
      </div>
    </section>
  );
}

/** Kinetic monochrome ribbon between the hero and the professionals fold. */
export function MarqueeStrip() {
  const group = (
    <>
      {MARQUEE.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <span className="marquee-sep" />
        </Fragment>
      ))}
    </>
  );
  return (
    <div className="marquee-strip" aria-hidden="true">
      <div className="marquee-track">
        <div className="marquee-group">{group}</div>
        <div className="marquee-group">{group}</div>
      </div>
    </div>
  );
}
