/* Fold 8 Reference Note:
 * Inspiration: DESIGN.md Fold 8 ambient radial brass spotlight + cta-recipes #1 @property conic orbit frame.
 * Move: Light Stone #F4F3EF ([data-surface="light"]) tonal rupture between Obsidian #0A0A0A FAQ and
 *       Pitch #050505 Footer; rotating @property --cta-angle brass perimeter card with high-contrast AAA ink,
 *       direct conversion CTA, 3 factual micro-guarantees, and Minha conta returning link.
 */

import { IconArrowRight, IconCheck } from "./Icons";
import s from "./landing.module.css";

const GUARANTEES = [
  "Sem cadastro para ver horários",
  "Pagamento só na barbearia",
  "Remarque ou cancele em Minha conta",
] as const;

export function FinalCtaSection() {
  return (
    <section
      id="agendar-agora"
      data-surface="light"
      className={`${s.section} ${s.sectionLight} ${s.finalSection}`}
      aria-labelledby="cta-final-heading"
    >
      <div className={s.grainOverlay} aria-hidden="true" />
      <div className={s.finalRadialGlow} aria-hidden="true" />

      <div className={s.container}>
        <div className={`${s.finalCard} ${s.reveal}`} data-reveal="">
          <p className={s.eyebrow}>AGENDA ABERTA</p>

          <h2 id="cta-final-heading" className={s.displayLg}>
            Escolha o serviço e garanta sua cadeira em segundos.
          </h2>

          <p className={s.finalLead}>
            Os horários livres que você vê são os horários reais da agenda do Thiago e do Gustavo.
            Escolhe, confirma e pronto.
          </p>

          <div className={s.finalActions}>
            <a
              href="/agendar"
              className={`${s.cta} ${s.ctaPillArrow}`}
              data-magnetic="true"
            >
              <span>Reservar meu horário agora</span>
              <span className={s.ctaArrowBadge} aria-hidden="true">
                <span className={s.ctaArrowA}>
                  <IconArrowRight width={16} height={16} />
                </span>
                <span className={s.ctaArrowB}>
                  <IconArrowRight width={16} height={16} />
                </span>
              </span>
            </a>

            <a href="/minha-conta" className={`${s.cta} ${s.ctaGlass}`}>
              Já tenho horário marcado
            </a>
          </div>

          <ul className={s.guaranteesList} aria-label="Garantias do agendamento">
            {GUARANTEES.map((text) => (
              <li key={text} className={s.guaranteeItem}>
                <span className={s.guaranteeIcon} aria-hidden="true">
                  <IconCheck width={14} height={14} />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
