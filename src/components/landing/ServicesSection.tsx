"use client";

/* Fold 3 Reference Note:
 * Inspiration: referências visuais.txt (Hodiie 1px hairline ledger + Blade & Co. surgical brass precision + DESIGN.md).
 * Move: Obsidian #0A0A0A ground breaking from Graphite Fold 2; live PostgreSQL catalog via listCatalog() with
 *       editorial Mon-Wed automatic discount strip, explicit PROMO · SEG A QUA (-R$ 5) badges on the 5 main services,
 *       high-contrast strikethrough base price + promotional price + Thu-Sat rule caption, and direct /agendar?service=<id>.
 */

import { useMemo, useState } from "react";
import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";
import {
  CATEGORY_ORDER,
  FALLBACK_SERVICE_DESCRIPTIONS,
  formatDayMonth,
  formatDiscountOff,
  formatMoney,
  formatWeekdaysShort,
  isSegQuaDays,
  type LandingServiceItem,
} from "./types";

interface ServicesSectionProps {
  services: LandingServiceItem[];
  timezone: string;
  todayWeekday: number;
}

function shouldShowEndDate(isoDate: string): boolean {
  const year = new Date(isoDate).getUTCFullYear();
  return Number.isFinite(year) && year < 2090;
}

export function ServicesSection({ services, timezone, todayWeekday }: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");

  const categories = useMemo(() => {
    const present = new Set(services.map((svc) => svc.category));
    const ordered: string[] = ["Todos"];
    for (const cat of CATEGORY_ORDER) {
      if (cat !== "Todos" && present.has(cat)) ordered.push(cat);
    }
    for (const cat of present) {
      if (!ordered.includes(cat)) ordered.push(cat);
    }
    return ordered;
  }, [services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === "Todos") return services;
    return services.filter((svc) => svc.category === selectedCategory);
  }, [services, selectedCategory]);

  const segQuaPromotions = useMemo(
    () =>
      services.filter(
        (svc) => svc.landingPromotion !== null && isSegQuaDays(svc.landingPromotion.daysOfWeek),
      ),
    [services],
  );

  const immediatePromotions = useMemo(
    () =>
      services.filter(
        (svc) => svc.landingPromotion !== null && svc.landingPromotion.daysOfWeek.length === 0,
      ),
    [services],
  );

  const hasAnyPromotion = segQuaPromotions.length > 0 || immediatePromotions.length > 0;
  const isSegQuaToday = [1, 2, 3].includes(todayWeekday);
  const isQuiSabToday = [4, 5, 6].includes(todayWeekday);

  return (
    <section
      id="servicos"
      className={`${s.section} ${s.sectionObsidian}`}
      aria-labelledby="servicos-heading"
    >
      <div className={s.container}>
        <div className={`${s.sectionHead} ${s.reveal}`} data-reveal="">
          <div>
            <p className={s.eyebrow}>SERVIÇOS · PREÇOS NA TELA</p>
            <h2 id="servicos-heading" className={s.displayLg}>
              Serviços pensados no detalhe.
            </h2>
          </div>
          <p className={s.sectionHeadCopy}>
            Preço e duração de cada serviço, sem surpresa no fim. Escolha um ou combine vários — o
            agendamento soma tudo para você.
          </p>
        </div>

        {segQuaPromotions.length > 0 && (
          <div
            className={s.promoBanner}
            role="region"
            aria-label="Promoção automática de segunda a quarta"
            data-testid="seg-qua-promo-banner"
          >
            <div className={s.promoBannerMain}>
              <div className={s.promoBannerPills}>
                <span className={s.promoBadge}>PROMOÇÃO AUTOMÁTICA · SEGUNDA A QUARTA</span>
                {isSegQuaToday ? (
                  <span className={s.promoTodayActive}>Hoje tem desconto (-R$ 5,00)</span>
                ) : (
                  <span className={s.promoTodayStandard}>
                    {isQuiSabToday
                      ? "Hoje: valor padrão · Agende Seg–Qua para -R$ 5,00"
                      : "Desconto automático ao agendar Seg–Qua"}
                  </span>
                )}
              </div>

              <p className={s.promoBannerHeadline}>
                R$ 5,00 de desconto nos 5 serviços principais. De quinta a sábado, valor padrão
                cheio.
              </p>

              <p className={s.promoBannerSub}>
                {isSegQuaToday
                  ? "Hoje é dia promocional (Segunda a Quarta): o desconto de R$ 5,00 já é aplicado automaticamente ao escolher seu horário. Os outros 13 serviços mantêm o valor padrão."
                  : "Ao escolher Segunda, Terça ou Quarta na agenda, o desconto de R$ 5,00 entra automaticamente. Os outros 13 serviços mantêm o valor padrão."}
              </p>
            </div>

            <div className={s.promoBannerLedger} aria-label="Resumo de valores por dia da semana">
              <div className={`${s.promoLedgerCell} ${s.promoLedgerCellHighlight}`}>
                <span className={s.promoLedgerDays}>SEG · TER · QUA</span>
                <strong className={s.promoLedgerValue}>-R$ 5,00</strong>
                <span className={s.promoLedgerCaption}>5 principais</span>
              </div>
              <div className={s.promoLedgerCell}>
                <span className={s.promoLedgerDays}>QUI · SEX · SÁB</span>
                <strong className={s.promoLedgerValue}>Valor padrão</strong>
                <span className={s.promoLedgerCaption}>Tabela cheia</span>
              </div>
            </div>
          </div>
        )}

        {immediatePromotions.length > 0 && (
          <div className={s.promoExtraBanner} role="region" aria-label="Ofertas ativas hoje">
            <span className={s.promoBadge}>OFERTA ATIVA HOJE</span>
            <span className={s.promoExtraText}>
              {immediatePromotions
                .map((svc) => `${svc.name}: ${svc.landingPromotion?.title ?? ""}`)
                .join(" · ")}
            </span>
          </div>
        )}

        <div className={s.tabsBar} role="tablist" aria-label="Filtrar serviços por categoria">
          {categories.map((category) => {
            const count =
              category === "Todos"
                ? services.length
                : services.filter((svc) => svc.category === category).length;
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="servicos-lista"
                className={s.tabPill}
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category}</span>
                <span className={s.tabCount}>{count}</span>
              </button>
            );
          })}
        </div>

        <div id="servicos-lista" role="tabpanel">
          {filteredServices.length === 0 ? (
            <div className={s.emptyState}>
              <p className={s.sectionHeadCopy}>Nenhum serviço nesta categoria no momento.</p>
              <button
                type="button"
                className={`${s.cta} ${s.ctaEditorial}`}
                onClick={() => setSelectedCategory("Todos")}
              >
                Ver todos os serviços
              </button>
            </div>
          ) : (
            <div className={s.servicesGrid}>
              {filteredServices.map((service) => {
                const desc =
                  service.description?.trim() ||
                  FALLBACK_SERVICE_DESCRIPTIONS[service.name] ||
                  null;
                const promo = service.landingPromotion;
                const hasPromo =
                  promo !== null && promo.promoPriceCents < service.basePriceCents;
                const isSegQua = hasPromo && isSegQuaDays(promo.daysOfWeek);
                const isRecurring = hasPromo && promo.daysOfWeek.length > 0;
                const discountCents = hasPromo ? service.basePriceCents - promo.promoPriceCents : 0;
                const endsFormatted =
                  hasPromo && !isRecurring && shouldShowEndDate(promo.endsAtIso)
                    ? formatDayMonth(promo.endsAtIso, timezone)
                    : "";

                const badgeLabel = hasPromo
                  ? isSegQua
                    ? `PROMO · SEG A QUA (${formatDiscountOff(discountCents)})`
                    : isRecurring
                      ? `PROMO · ${formatWeekdaysShort(promo.daysOfWeek).toLocaleUpperCase("pt-BR")} (${formatDiscountOff(discountCents)})`
                      : promo.title
                  : null;

                return (
                  <article
                    key={service.id}
                    className={`${s.serviceRow} ${hasPromo ? s.serviceRowPromo : ""}`}
                    data-service-name={service.name}
                    data-has-promo={hasPromo ? "true" : "false"}
                  >
                    <div className={s.serviceTop}>
                      <div>
                        <h3 className={s.serviceName}>{service.name}</h3>
                        <span className={s.serviceMeta}>
                          {service.category.toLocaleUpperCase("pt-BR")} · {service.durationMinutes}{" "}
                          MIN
                        </span>
                      </div>
                      {badgeLabel && <span className={s.promoBadge}>{badgeLabel}</span>}
                    </div>

                    {desc && <p className={s.serviceDesc}>{desc}</p>}

                    <div className={s.serviceBottom}>
                      <div className={s.priceBlock}>
                        {hasPromo ? (
                          <div className={s.priceStack}>
                            <div className={s.priceNumbers}>
                              <del className={s.priceOld}>
                                {formatMoney(service.basePriceCents)}
                              </del>
                              <span className={s.priceNow}>
                                {formatMoney(promo.promoPriceCents)}
                              </span>
                            </div>
                            <span className={s.priceRuleNote}>
                              {isSegQua
                                ? `Seg a Qua · ${formatMoney(service.basePriceCents)} Qui–Sáb`
                                : isRecurring
                                  ? `${formatWeekdaysShort(promo.daysOfWeek)} · ${formatMoney(service.basePriceCents)} demais dias`
                                  : `Oferta ativa hoje${endsFormatted ? ` · até ${endsFormatted}` : ""}`}
                            </span>
                          </div>
                        ) : (
                          <span className={s.priceNow}>{formatMoney(service.basePriceCents)}</span>
                        )}
                      </div>

                      <a
                        href={`/agendar?service=${encodeURIComponent(service.id)}`}
                        className={s.serviceAction}
                        aria-label={`Agendar ${service.name}`}
                      >
                        <span>Agendar</span>
                        <span className={s.serviceArrow} aria-hidden="true">
                          <IconArrowRight width={14} height={14} />
                        </span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className={s.servicesFooter}>
          {hasAnyPromotion ? (
            <p className={s.servicesPromoNote}>
              Promoção de Segunda a Quarta aplicada automaticamente pela data da visita. Quinta a
              sábado: valor padrão cheio.
            </p>
          ) : (
            <span />
          )}

          <a href="/agendar" className={`${s.cta} ${s.ctaShimmer}`}>
            <span>Montar meu agendamento</span>
            <IconArrowRight width={16} height={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
