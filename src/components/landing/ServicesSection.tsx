"use client";

/* Fold 3 Reference Note:
 * Inspiration: PLAYBOOK §3 Fold 5 interactive category tabs + 1px hairline ledger grid (Blade & Co. + Hodiie).
 * Move: Obsidian #0A0A0A ground breaking from Graphite Fold 2; live PostgreSQL catalog + active promotions
 *       with amber PROMO badge, strikethrough base price, and direct /agendar?service=<id> handoff.
 */

import { useMemo, useState } from "react";
import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";
import {
  CATEGORY_ORDER,
  FALLBACK_SERVICE_DESCRIPTIONS,
  formatDayMonth,
  formatMoney,
  type LandingServiceItem,
} from "./types";

interface ServicesSectionProps {
  services: LandingServiceItem[];
  timezone: string;
}

export function ServicesSection({ services, timezone }: ServicesSectionProps) {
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

  const activePromotions = useMemo(
    () => services.filter((svc) => svc.promotion && svc.promotion.showOnLanding),
    [services],
  );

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

        {activePromotions.length > 0 && (
          <div className={s.promoBanner} role="region" aria-label="Promoções ativas">
            <div className={s.promoBannerTitle}>
              <span className={s.promoBadge}>PROMO</span>
              <span>
                {activePromotions
                  .map((svc) => `${svc.name}: ${svc.promotion?.title ?? ""}`)
                  .join(" · ")}
              </span>
            </div>
            <span className={`${s.mono} ${s.serviceMeta}`}>
              Promoções aplicadas automaticamente ao agendar.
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
                const hasPromo =
                  service.promotion !== null && service.priceCents < service.basePriceCents;
                const showPromoBadge = service.promotion !== null && service.promotion.showOnLanding;
                const endsFormatted = service.promotion
                  ? formatDayMonth(service.promotion.endsAtIso, timezone)
                  : "";

                return (
                  <article key={service.id} className={s.serviceRow}>
                    <div className={s.serviceTop}>
                      <div>
                        <h3 className={s.serviceName}>{service.name}</h3>
                        <span className={s.serviceMeta}>
                          {service.category.toLocaleUpperCase("pt-BR")} · {service.durationMinutes}{" "}
                          MIN
                        </span>
                      </div>
                      {showPromoBadge && <span className={s.promoBadge}>PROMO</span>}
                    </div>

                    {desc && <p className={s.serviceDesc}>{desc}</p>}

                    {showPromoBadge && service.promotion && (
                      <p className={s.servicePromoInfo}>
                        {service.promotion.title}
                        {service.promotion.description ? ` — ${service.promotion.description}` : ""}
                        {endsFormatted ? ` · Válida até ${endsFormatted}` : ""}
                      </p>
                    )}

                    <div className={s.serviceBottom}>
                      <div className={s.priceBlock}>
                        {hasPromo && (
                          <del className={s.priceOld}>{formatMoney(service.basePriceCents)}</del>
                        )}
                        <span className={s.priceNow}>{formatMoney(service.priceCents)}</span>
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
          {activePromotions.length > 0 ? (
            <p className={s.servicesPromoNote}>
              Promoções aplicadas automaticamente ao agendar.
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
