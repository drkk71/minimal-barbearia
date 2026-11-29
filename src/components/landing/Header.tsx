"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Floating adaptive capsule of the LP v2: samples the section under the capsule
 * (light surface → white glass, dark surface → smoked glass), drives the reading
 * progress bar and owns the mobile drawer (Esc closes, links close it).
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    const progress = progressRef.current;
    if (!header || !progress) return;
    let pending = false;
    let raf = 0;
    const sync = () => {
      pending = false;
      const y = header.getBoundingClientRect().top + header.offsetHeight / 2;
      const regions = Array.from(
        document.querySelectorAll<HTMLElement>(".lp-v2 main > section, .lp-v2 .marquee-strip, .lp-v2 .site-footer"),
      );
      const region = regions.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom > y;
      });
      setOverDark(Boolean(region && region.dataset.surface !== "light"));
      const extent = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${extent > 0 ? Math.min(1, window.scrollY / extent) : 0})`;
    };
    const queue = () => {
      if (!pending) {
        pending = true;
        raf = requestAnimationFrame(sync);
      }
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    sync();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="reading-progress" aria-hidden="true" ref={progressRef} />

      <header className={`site-header${open || overDark ? " is-dark" : ""}`} id="top" ref={headerRef}>
        <div className="header-capsule">
          <a className="brand-link" href="#hero" aria-label="Minimal Barbearia — Início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-minimal.png" alt="Logo Minimal Barbearia" className="brand-logo" width={34} height={34} />
            <span className="brand-wordmark">MINIMAL</span>
            <span className="brand-sub">BARBEARIA</span>
          </a>

          <nav className="nav-links" aria-label="Navegação principal">
            <a href="#profissionais">Profissionais</a>
            <a href="#espaco">Espaço</a>
            <a href="#pacotes">Pacotes</a>
            <a href="#horarios">Horários</a>
          </nav>

          <div className="header-actions">
            <Link className="nav-account" href="/minha-conta">
              Minha Conta
            </Link>
            <Link className="cta cta-chrome-primary header-cta" href="/agendar">
              <span className="cta-label-desktop">Agendar horário</span>
              <span className="cta-label-mobile">Agendar</span>
            </Link>
            <button
              type="button"
              className="mobile-menu-btn"
              id="mobile-menu-toggle"
              ref={menuBtnRef}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <line x1="4" y1="8" x2="20" y2="8" />
                <line x1="4" y1="16" x2="20" y2="16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-drawer${open ? " is-open" : ""}`} id="mobile-drawer" aria-hidden={!open} inert={!open}>
        <a href="#profissionais" onClick={close}>Profissionais</a>
        <a href="#antes-depois" onClick={close}>Antes e Depois</a>
        <a href="#espaco" onClick={close}>Espaço e Avaliações</a>
        <a href="#pacotes" onClick={close}>Pacotes 30 dias</a>
        <a href="#horarios" onClick={close}>Localização e Horários</a>
        <Link href="/minha-conta" onClick={close}>Minha Conta</Link>
        <Link className="cta cta-chrome-primary drawer-cta" href="/agendar" onClick={close}>
          Agendar horário
        </Link>
      </div>
    </>
  );
}
