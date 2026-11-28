/* Fold 1 Reference Note:
 * Inspiration: Blade & Co. dark editorial hero + Hodiie Fold 1A asymmetric 58/42 + Minimal JRL brass identity.
 * Move: Pitch #050505 stage with right-anchored editorial bench photography + lateral scrim on desktop;
 *       on mobile 390x844, clean stacked pitch canvas with CTA visible above the fold and 16:10 photo below.
 */

import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";

export function HeroSection() {
  return (
    <section id="topo" className={`${s.section} ${s.sectionVoid} ${s.hero}`} aria-label="Apresentação">
      <div className={s.grainOverlay} aria-hidden="true" />

      {/* Desktop full-bleed low-key photography with lateral scrim */}
      <div className={s.heroBackdropDesktop} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-barbearia.png"
          alt="Bancada escura de barbearia com ferramenta metálica em destaque — imagem ilustrativa"
          width={1376}
          height={768}
          fetchPriority="high"
        />
        <div className={s.heroBackdropScrim} />
      </div>

      {/* Cursive monogram m watermark & hollow display background (observed in Minimal posts) */}
      <svg className={s.heroWatermark} viewBox="0 0 400 400" fill="none" aria-hidden="true">
        <circle cx="200" cy="200" r="188" stroke="currentColor" strokeWidth="1.5" />
        <text
          x="50%"
          y="62%"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontWeight="700"
          fontSize="220"
          fill="currentColor"
        >
          m
        </text>
      </svg>
      <div className={s.heroOutlineBg} aria-hidden="true">
        MINIMAL
      </div>

      <div className={s.container}>
        <div className={s.heroInner}>
          <div className={s.heroCopy}>
            <p className={s.eyebrow}>PERDÕES · MG · RUA FERNÃO DIAS, 308A</p>

            <h1 className={`${s.displayXl} ${s.heroTitle}`}>
              Corte preciso. Visual sem excesso.
            </h1>

            <p className={`${s.lead} ${s.heroLead}`}>
              Escolha o serviço, o barbeiro e um horário livre de verdade — direto do celular, em
              poucos toques. Você só paga quando sentar na cadeira.
            </p>

            <div className={s.heroCtas}>
              <a
                href="/agendar"
                className={`${s.cta} ${s.ctaPillArrow}`}
                data-magnetic="true"
              >
                <span>Agendar meu horário</span>
                <span className={s.ctaArrowBadge} aria-hidden="true">
                  <span className={s.ctaArrowA}>
                    <IconArrowRight width={16} height={16} />
                  </span>
                  <span className={s.ctaArrowB}>
                    <IconArrowRight width={16} height={16} />
                  </span>
                </span>
              </a>
              <a href="#servicos" className={`${s.cta} ${s.ctaGlass}`}>
                Ver serviços e pacotes
              </a>
            </div>

            <p className={s.heroMicro}>Sem cadastro para ver os horários livres.</p>

            <div className={s.heroProofBar} aria-label="Avaliação e horários de funcionamento">
              <span>★ 5.0 no AppBarber · Seg–Sex 08h–20h · Sáb 08h–18h</span>
            </div>
          </div>
        </div>

        {/* Mobile Hero visual block below CTA so portrait/copy never collide */}
        <figure className={s.heroMediaMobile}>
          <div className={s.heroMediaMobileFrame}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-barbearia.png"
              alt="Bancada escura de barbearia com ferramenta metálica em destaque — imagem ilustrativa"
              width={1376}
              height={768}
            />
          </div>
          <figcaption className={s.heroMediaMobileCaption}>Imagem ilustrativa</figcaption>
        </figure>
      </div>

      <p className={s.heroCaptionDesktop} aria-hidden="true">
        Imagem ilustrativa
      </p>

      <div id="hero-sentinel" className={s.heroSentinel} aria-hidden="true" />
    </section>
  );
}
