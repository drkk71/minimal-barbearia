/* Fold 4 Reference Note:
 * Inspiration: PLAYBOOK §3 Fold 7 3-tier pricing with contrasting featured obsidian center card on light mineral stone (#F4F3EF).
 * Move: Tonal rupture [data-surface="light"] breaking obsidian/graphite dark sequence; real PostgreSQL packages
 *       with dynamic unit-price calculation and 3-step presencial activation ledger.
 */

import type { CSSProperties } from "react";
import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";
import { formatMoney, type LandingPackageItem } from "./types";

interface PackagesSectionProps {
  packages: LandingPackageItem[];
}

function getPackageSortWeight(pkg: LandingPackageItem): number {
  const lower = pkg.name.toLocaleLowerCase("pt-BR");
  if (lower.includes("corte") && lower.includes("barba")) return 1; // Center featured slot
  if (lower.includes("corte")) return 0; // Left slot
  if (lower.includes("barba")) return 2; // Right slot
  return 3;
}

function isFeaturedPackage(pkg: LandingPackageItem): boolean {
  const lower = pkg.name.toLocaleLowerCase("pt-BR");
  return lower.includes("corte") && lower.includes("barba");
}

function buildValueLine(pkg: LandingPackageItem): string {
  if (pkg.description && pkg.description.trim().length > 0) {
    return pkg.description.trim();
  }
  const perVisit = Math.round(pkg.priceCents / Math.max(1, pkg.totalCredits));
  const base = pkg.serviceBasePriceCents;
  const lower = pkg.name.toLocaleLowerCase("pt-BR");

  if (
    lower.includes("corte") &&
    lower.includes("barba") &&
    pkg.totalCredits === 4 &&
    pkg.priceCents === 15000 &&
    base === 5500
  ) {
    return "4 cortes com barba pelo valor de 3 — de R$ 55,00 por R$ 37,50 cada.";
  }
  if (
    lower.includes("4 cortes") &&
    !lower.includes("barba") &&
    pkg.totalCredits === 4 &&
    pkg.priceCents === 10000 &&
    base === 3500
  ) {
    return "4 cortes — de R$ 35,00 por R$ 25,00 cada.";
  }
  if (
    lower.includes("4 barbas") &&
    pkg.totalCredits === 4 &&
    pkg.priceCents === 7000 &&
    base === 2500
  ) {
    return "4 barbas pelo valor de 3 — de R$ 25,00 por R$ 17,50 cada.";
  }

  return `${pkg.totalCredits} visitas de ${pkg.serviceName} — de ${formatMoney(base)} por ${formatMoney(perVisit)} cada.`;
}

const HOW_STEPS = [
  { num: "01", text: "Crie sua conta e agende normalmente." },
  { num: "02", text: "Na barbearia, compre o pacote e peça a ativação ao Thiago." },
  {
    num: "03",
    text: "Nos próximos agendamentos, use seus créditos — saldo e validade ficam em Minha conta.",
  },
] as const;

export function PackagesSection({ packages }: PackagesSectionProps) {
  const ordered = [...packages].sort((a, b) => getPackageSortWeight(a) - getPackageSortWeight(b));

  return (
    <section
      id="pacotes"
      data-surface="light"
      className={`${s.section} ${s.sectionLight}`}
      aria-labelledby="pacotes-heading"
    >
      <div className={s.container}>
        <div className={`${s.sectionHead} ${s.reveal}`} data-reveal="">
          <div>
            <p className={s.eyebrow}>PACOTES · 4 VISITAS EM 30 DIAS</p>
            <h2 id="pacotes-heading" className={s.displayLg}>
              Mais constância, menos custo por visita.
            </h2>
          </div>
          <p className={s.sectionHeadCopy}>
            Quem mantém o visual em dia paga menos por cada visita. Você compra o pacote na
            barbearia, o Thiago ativa na sua conta e o saldo aparece em Minha conta.
          </p>
        </div>

        <div className={s.packagesGrid}>
          {ordered.map((pkg, idx) => {
            const featured = isFeaturedPackage(pkg);
            return (
              <article
                key={pkg.id}
                className={`${s.packageCard} ${featured ? s.packageCardFeatured : ""} ${s.reveal}`}
                data-reveal=""
                style={{ "--reveal-delay": `${idx * 70}ms` } as CSSProperties}
              >
                {featured && <span className={s.packageBadge}>O MAIS COMPLETO</span>}

                <span className={s.packageMeta}>
                  {pkg.validityDays} DIAS · ATIVAÇÃO PRESENCIAL
                </span>

                <h3 className={s.displayMd}>{pkg.name}</h3>

                <div className={`${s.packagePrice} ${s.mono}`}>{formatMoney(pkg.priceCents)}</div>

                <p className={s.packageValueLine}>{buildValueLine(pkg)}</p>

                <div className={s.packageCtaWrap}>
                  <a
                    href="/agendar"
                    className={`${s.cta} ${s.ctaPillArrow} ${s.packageCtaFull}`}
                    data-magnetic="true"
                  >
                    <span>{featured ? "Quero garantir meu pacote" : "Garantir meu pacote"}</span>
                    <span className={s.ctaArrowBadge} aria-hidden="true">
                      <span className={s.ctaArrowA}>
                        <IconArrowRight width={16} height={16} />
                      </span>
                      <span className={s.ctaArrowB}>
                        <IconArrowRight width={16} height={16} />
                      </span>
                    </span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <ol className={s.howItWorks} aria-label="Como ativar e usar seu pacote">
          {HOW_STEPS.map((step) => (
            <li key={step.num} className={s.howStep}>
              <span className={s.howNumber}>{step.num}</span>
              <p className={s.howText}>{step.text}</p>
            </li>
          ))}
        </ol>

        <div className={s.packagesFoot}>
          <p className={s.packagesLegal}>
            Validade de 30 dias a partir da ativação. Pagamento só na barbearia: dinheiro, Pix,
            débito ou crédito.
          </p>
          <a href="/minha-conta" className={s.lightTextLink}>
            <span>Ver meu saldo em Minha conta</span>
            <IconArrowRight width={14} height={14} />
          </a>
        </div>
      </div>
    </section>
  );
}
