/* Fold 2 Reference Note:
 * Inspiration: Blueprint E editorial social proof + hairline 4-column amenities ledger (Hodiie / DESIGN.md).
 * Move: Graphite #121212 rupture from Pitch Hero; asymmetric 5/7 split pairing verbatim AppBarber 5.0 quotes
 *       with the dark architectural interior frame + 1px hairline 4-column amenities bar.
 */

import type { CSSProperties } from "react";
import { IconCoffee, IconLounge, IconSnowflake, IconStar, IconWifi } from "./Icons";
import s from "./landing.module.css";

const REVIEWS = [
  {
    quote: "QUALIDADE E EXCELÊNCIA!",
    author: "Leonardo H. de Jesus",
    source: "Avaliação no AppBarber",
  },
  {
    quote: "melhor da cidade, muito diferenciado!",
    author: "Lucas Dos Santos Silva",
    source: "Avaliação no AppBarber",
  },
] as const;

const AMENITIES = [
  {
    index: "01",
    title: "Totalmente climatizado",
    text: "Estrutura toda climatizada, do salão à espera.",
    Icon: IconSnowflake,
  },
  {
    index: "02",
    title: "Café cortesia",
    text: "Um café por conta da casa enquanto você espera.",
    Icon: IconCoffee,
  },
  {
    index: "03",
    title: "Wi-Fi disponível",
    text: "Conectado do momento em que chega até a hora de sair.",
    Icon: IconWifi,
  },
  {
    index: "04",
    title: "Espera exclusiva",
    text: "Um ambiente reservado para quem aguarda a vez.",
    Icon: IconLounge,
  },
] as const;

export function ExperienceSection() {
  return (
    <section
      id="experiencia"
      className={`${s.section} ${s.sectionGraphite}`}
      aria-labelledby="experiencia-heading"
    >
      <div className={s.container}>
        <div className={s.experienceTop}>
          <div className={`${s.proofColumn} ${s.reveal}`} data-reveal="">
            <div>
              <p className={s.eyebrow}>AVALIAÇÃO 5.0 NO APPBARBER</p>
              <h2 id="experiencia-heading" className={s.displayLg}>
                Quem senta na cadeira volta.
              </h2>
            </div>

            <p className={s.sectionHeadCopy}>
              Nota média 5.0 em avaliações reais no AppBarber. Duas delas, palavra por palavra:
            </p>

            <div className={s.ratingHero} aria-label="Nota média 5.0 de 5 estrelas no AppBarber">
              <span className={`${s.ratingScore} ${s.mono}`}>5.0</span>
              <span className={s.ratingStars} aria-hidden="true">
                <IconStar width={18} height={18} />
                <IconStar width={18} height={18} />
                <IconStar width={18} height={18} />
                <IconStar width={18} height={18} />
                <IconStar width={18} height={18} />
              </span>
            </div>

            <div className={s.quotesStack}>
              {REVIEWS.map((item) => (
                <blockquote key={item.author} className={s.quoteCard}>
                  <p className={s.quoteText}>&ldquo;{item.quote}&rdquo;</p>
                  <footer className={s.quoteMeta}>
                    <span className={s.quoteAuthor}>{item.author}</span>
                    <span>{item.source}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>

          <figure
            className={`${s.spaceFigure} ${s.reveal}`}
            data-reveal=""
            style={{ "--reveal-delay": "90ms" } as CSSProperties}
          >
            <div className={s.spaceImageWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/espaco-minimal.png"
                alt="Interior escuro de barbearia com duas poltronas pretas e espelhos com luz em latão — imagem ilustrativa"
                width={1672}
                height={941}
                loading="lazy"
              />
            </div>
            <figcaption className={s.spaceCaption}>
              Imagem ilustrativa — fotos do nosso espaço chegam em breve.
            </figcaption>
          </figure>
        </div>

        <div className={s.amenitiesGrid} aria-label="Comodidades da barbearia">
          {AMENITIES.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <article
                key={item.index}
                className={`${s.amenityCell} ${s.reveal}`}
                data-reveal=""
                style={{ "--reveal-delay": `${idx * 60}ms` } as CSSProperties}
              >
                <div className={s.amenityHead}>
                  <span className={s.amenityIndex}>{item.index}</span>
                  <Icon width={20} height={20} />
                </div>
                <h3 className={s.amenityTitle}>{item.title}</h3>
                <p className={s.amenityText}>{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
