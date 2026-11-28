/* Fold 5 Reference Note:
 * Inspiration: Blade & Co. Team editorial cards + DESIGN.md face-protected 3:4 portrait framing (object-position 50% 18%).
 * Move: Graphite #121212 rupture back from Light Stone Fold 4; dynamic PostgreSQL active barbers with refined
 *       5/7 split cards (preventing upscaling of Thiago's 150px-source portrait) and elegant monogram fallback.
 */

import type { CSSProperties } from "react";
import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";
import { getInitials, type LandingBarberItem } from "./types";

interface BarbersSectionProps {
  barbers: LandingBarberItem[];
}

function resolveBarberAvatar(barber: LandingBarberItem): string | null {
  if (barber.avatarUrl && barber.avatarUrl.trim().length > 0) {
    return barber.avatarUrl.trim();
  }
  if (barber.slug === "thiago") return "/images/thiago-editorial.png";
  if (barber.slug === "gustavo") return "/images/gustavo-editorial.png";
  return null;
}

function resolveBarberRole(barber: LandingBarberItem): string {
  if (barber.role === "ADMIN" || barber.slug === "thiago") return "DONO · BARBEIRO";
  return "BARBEIRO";
}

function resolveBarberDescription(barber: LandingBarberItem): string | null {
  if (barber.bio && barber.bio.trim().length > 0) return barber.bio.trim();
  if (barber.slug === "thiago") return "Responde pela casa e atende na própria cadeira.";
  if (barber.slug === "gustavo") {
    return "Barbeiro da Minimal, com agenda própria aberta para reserva online.";
  }
  return null;
}

function resolveBarberAlt(barber: LandingBarberItem): string {
  if (barber.slug === "thiago") return "Retrato de Thiago, dono e barbeiro da Minimal Barbearia";
  if (barber.slug === "gustavo") return "Retrato de Gustavo, barbeiro da Minimal Barbearia";
  return `Retrato de ${barber.displayName}, barbeiro da Minimal Barbearia`;
}

export function BarbersSection({ barbers }: BarbersSectionProps) {
  return (
    <section
      id="barbeiros"
      className={`${s.section} ${s.sectionGraphite}`}
      aria-labelledby="barbeiros-heading"
    >
      <div className={s.container}>
        <div className={`${s.sectionHead} ${s.reveal}`} data-reveal="">
          <div>
            <p className={s.eyebrow}>A EQUIPE</p>
            <h2 id="barbeiros-heading" className={s.displayLg}>
              Quem assume a cadeira.
            </h2>
          </div>
          <p className={s.sectionHeadCopy}>
            Escolha com quem quer cortar ou deixe o sistema encontrar o primeiro horário livre.
          </p>
        </div>

        <div className={s.barbersGrid}>
          {barbers.map((barber, idx) => {
            const avatarSrc = resolveBarberAvatar(barber);
            const roleLabel = resolveBarberRole(barber);
            const description = resolveBarberDescription(barber);
            const initials = getInitials(barber.displayName);

            return (
              <article
                key={barber.id}
                className={`${s.barberCard} ${s.reveal}`}
                data-reveal=""
                style={{ "--reveal-delay": `${idx * 80}ms` } as CSSProperties}
              >
                <div className={s.barberMedia}>
                  {avatarSrc ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={avatarSrc}
                        alt={resolveBarberAlt(barber)}
                        width={640}
                        height={800}
                        loading="lazy"
                      />
                      <div className={s.barberMediaScrim} aria-hidden="true" />
                    </>
                  ) : (
                    <div
                      className={s.barberMonogram}
                      role="img"
                      aria-label={`Monograma de ${barber.displayName}`}
                    >
                      {initials}
                    </div>
                  )}
                </div>

                <div className={s.barberBody}>
                  <span className={s.barberRole}>{roleLabel}</span>
                  <h3 className={s.displayMd}>{barber.displayName}</h3>
                  {description && <p className={s.barberBio}>{description}</p>}

                  <div className={s.barberAction}>
                    <a
                      href={`/agendar?barber=${encodeURIComponent(barber.slug)}`}
                      className={`${s.cta} ${s.ctaEditorial}`}
                    >
                      <span>Agendar com {barber.displayName}</span>
                      <IconArrowRight width={14} height={14} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className={`${s.anyBarberBar} ${s.reveal}`} data-reveal="">
          <p className={s.anyBarberText}>
            Tanto faz quem corta? Escolha &ldquo;Qualquer disponível&rdquo; e pegue o primeiro
            horário livre.
          </p>
          <a href="/agendar" className={s.serviceAction}>
            <span>Ver primeiro horário livre</span>
            <span className={s.serviceArrow} aria-hidden="true">
              <IconArrowRight width={14} height={14} />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
