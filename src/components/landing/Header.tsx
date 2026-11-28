"use client";

/* Fold 0 Reference Note:
 * Inspiration: Hodiie Fold 0 floating glass capsule + DESIGN.md Minimal wordmark.
 * Move: Fixed pill capsule with blur(18px), max 4 links, Minha conta, single brass CTA, accessible mobile drawer.
 */

import { useEffect, useState } from "react";
import { IconArrowRight, IconClose, IconMenu } from "./Icons";
import s from "./landing.module.css";

const NAV_LINKS = [
  { href: "#servicos", label: "Serviços" },
  { href: "#pacotes", label: "Pacotes" },
  { href: "#barbeiros", label: "Barbeiros" },
  { href: "#horarios", label: "Horários" },
] as const;

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div className={s.headerWrap}>
        <header className={s.navCapsule} aria-label="Navegação principal">
          <a href="#topo" className={s.brandLockup} aria-label="Minimal Barbearia — início">
            <span className={s.brandMark}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo-minimal.png"
                alt="Logo da Minimal Barbearia"
                width={36}
                height={36}
              />
            </span>
            <span className={s.brandWordmark}>MINIMAL</span>
          </a>

          <nav aria-label="Seções da página">
            <ul className={s.navList}>
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={s.navLink}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={s.navActions}>
            <a href="/minha-conta" className={s.accountLink}>
              Minha conta
            </a>
            <a
              href="/agendar"
              className={`${s.cta} ${s.ctaPillArrow} ${s.ctaSm} ${s.headerCta}`}
              data-magnetic="true"
            >
              <span>Agendar horário</span>
              <span className={`${s.ctaArrowBadge} ${s.headerArrowBadge}`} aria-hidden="true">
                <span className={s.ctaArrowA}>
                  <IconArrowRight width={14} height={14} />
                </span>
                <span className={s.ctaArrowB}>
                  <IconArrowRight width={14} height={14} />
                </span>
              </span>
            </a>
            <button
              type="button"
              className={s.menuToggle}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <IconClose width={18} height={18} /> : <IconMenu width={18} height={18} />}
            </button>
          </div>
        </header>
      </div>

      {menuOpen && (
        <div
          className={s.mobileDrawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMenuOpen(false);
          }}
        >
          <div id="mobile-nav-drawer" className={s.mobileDrawer}>
            <nav className={s.mobileDrawerNav} aria-label="Links do menu mobile">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={s.mobileDrawerLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{item.label}</span>
                  <IconArrowRight width={16} height={16} />
                </a>
              ))}
              <a
                href="/minha-conta"
                className={s.mobileDrawerLink}
                onClick={() => setMenuOpen(false)}
              >
                <span>Minha conta</span>
                <IconArrowRight width={16} height={16} />
              </a>
            </nav>
            <div style={{ paddingTop: 10 }}>
              <a
                href="/agendar"
                className={`${s.cta} ${s.ctaPillArrow} ${s.packageCtaFull}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>Agendar horário</span>
                <span className={s.ctaArrowBadge} aria-hidden="true">
                  <span className={s.ctaArrowA}>
                    <IconArrowRight width={15} height={15} />
                  </span>
                  <span className={s.ctaArrowB}>
                    <IconArrowRight width={15} height={15} />
                  </span>
                </span>
              </a>
            </div>
            <p className={s.mobileDrawerFooter}>Seg–Sex 08h–20h · Sáb 08h–18h</p>
          </div>
        </div>
      )}
    </>
  );
}
