/* Fold 7 Reference Note:
 * Inspiration: Minimal official post-05-horarios.jpg white hairline schedule box + Hodiie mineral stone rupture.
 * Move: Second light tonal rupture (#F4F3EF [data-surface="light"]) breaking Obsidian Fold 6; asymmetric 5/7
 *       split pairing verified address/Maps/contact with architectural schedule table and dynamic "Hoje" badge.
 */

import { IconArrowRight, IconInstagram, IconMapPin, IconPhone } from "./Icons";
import s from "./landing.module.css";
import { INSTAGRAM_URL, MAPS_URL, PHONE_DISPLAY, PHONE_HREF } from "./types";

interface LocationSectionProps {
  todayGroup: "weekday" | "saturday" | "sunday";
}

export function LocationSection({ todayGroup }: LocationSectionProps) {
  return (
    <section
      id="horarios"
      data-surface="light"
      className={`${s.section} ${s.sectionLight}`}
      aria-labelledby="horarios-heading"
    >
      <div className={s.container}>
        <div className={s.locationGrid}>
          <div className={`${s.locationInfo} ${s.reveal}`} data-reveal="">
            <div>
              <p className={s.eyebrow}>ONDE FICA</p>
              <h2 id="horarios-heading" className={s.displayLg}>
                No centro de Perdões, no seu horário.
              </h2>
            </div>

            <p className={s.sectionHeadCopy}>
              Rua Fernão Dias, 308A, perto do CB Supermercados. Ambiente climatizado e café cortesia
              esperando você.
            </p>

            <div className={s.infoBlock}>
              <span className={s.infoLabel}>ENDEREÇO</span>
              <p className={s.infoPrimary}>Rua Fernão Dias, 308A — Centro</p>
              <p className={s.infoSecondary}>Perdões/MG · CEP 37260-000</p>
              <p className={s.infoSecondary}>Perto do CB Supermercados</p>
            </div>

            <div className={s.locationActions}>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${s.cta} ${s.ctaMaps}`}
                aria-label="Abrir a localização da Minimal Barbearia no Google Maps (abre em nova aba)"
              >
                <IconMapPin width={16} height={16} />
                <span>Abrir no Google Maps ↗</span>
              </a>
            </div>

            <div className={s.contactGrid}>
              <div>
                <span className={s.infoLabel}>TELEFONE</span>
                <div>
                  <a href={PHONE_HREF} className={s.contactLink}>
                    <IconPhone width={16} height={16} />
                    <span>{PHONE_DISPLAY}</span>
                  </a>
                </div>
              </div>
              <div>
                <span className={s.infoLabel}>INSTAGRAM</span>
                <div>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.contactLink}
                  >
                    <IconInstagram width={16} height={16} />
                    <span>@minimalbarbearia</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className={`${s.scheduleColumn} ${s.reveal}`} data-reveal="">
            <div className={s.scheduleCard} aria-label="Tabela de horários de funcionamento">
              <div className={s.scheduleCardHead}>
                <span>HORÁRIOS</span>
                <span>PERDÕES · MG</span>
              </div>

              <div className={s.scheduleRow}>
                <div className={s.scheduleDay}>
                  <span>Segunda a sexta</span>
                  {todayGroup === "weekday" && <span className={s.todayBadge}>Hoje</span>}
                </div>
                <div className={s.scheduleTime}>08:00 às 20:00</div>
              </div>

              <div className={s.scheduleRow}>
                <div className={s.scheduleDay}>
                  <span>Sábado</span>
                  {todayGroup === "saturday" && <span className={s.todayBadge}>Hoje</span>}
                </div>
                <div className={s.scheduleTime}>08:00 às 18:00</div>
              </div>

              <div className={s.scheduleRow}>
                <div className={s.scheduleDay}>
                  <span>Domingo</span>
                  {todayGroup === "sunday" && <span className={s.todayBadge}>Hoje</span>}
                </div>
                <div className={s.scheduleTime}>Fechado</div>
              </div>
            </div>

            <p className={s.infoSecondary}>
              Aos domingos, horários extras podem ser abertos pelos barbeiros — quando houver, eles
              aparecem no agendamento.
            </p>

            <div className={s.paymentCard}>
              <span className={s.infoLabel}>PAGAMENTO NA BARBEARIA</span>
              <p className={s.infoPrimary}>
                Dinheiro · Pix · Débito (Visa, Master) · Crédito (Visa, Master, Elo e outros)
              </p>
              <p className={s.infoSecondary}>
                Nada é cobrado online. Você paga ao final do atendimento.
              </p>
            </div>

            <div className={s.locationActions}>
              <a href="/agendar" className={`${s.cta} ${s.ctaEditorial}`}>
                <span>Ver horários livres</span>
                <IconArrowRight width={14} height={14} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
