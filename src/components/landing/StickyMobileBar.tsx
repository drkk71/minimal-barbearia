"use client";

import { useEffect, useState } from "react";
import { IconArrowRight } from "./Icons";
import s from "./landing.module.css";

/**
 * Mobile sticky conversion bar.
 * Strictly hidden while Hero (#topo) is visible in viewport so it NEVER covers Hero CTA or copy.
 * Uses IntersectionObserver on #topo + passive scroll check so fast programmatic jumps also sync.
 */
export function StickyMobileBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("topo");
    if (!hero) return;

    const evaluate = () => {
      const rect = hero.getBoundingClientRect();
      // Visible ONLY once the Hero bottom has scrolled past the top edge (<= 56px mobile header)
      setVisible(rect.bottom <= 56);
    };

    evaluate();

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 56);
        },
        { threshold: 0 },
      );
      observer.observe(hero);
    }

    window.addEventListener("scroll", evaluate, { passive: true });
    window.addEventListener("resize", evaluate, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", evaluate);
      window.removeEventListener("resize", evaluate);
    };
  }, []);

  return (
    <aside
      className={`${s.stickyMobileBar} ${visible ? s.stickyMobileBarVisible : ""}`}
      aria-label="Atalho para agendamento"
      aria-hidden={!visible}
      data-testid="sticky-mobile-bar"
      data-visible={visible ? "true" : "false"}
    >
      <span className={s.stickyMobileMeta}>Seg–Sex 08h–20h · Sáb 08h–18h</span>
      <a
        href="/agendar"
        tabIndex={visible ? 0 : -1}
        className={`${s.cta} ${s.ctaPillArrow} ${s.ctaSm}`}
      >
        <span>Agendar meu horário</span>
        <span className={s.ctaArrowBadge} aria-hidden="true">
          <span className={s.ctaArrowA}>
            <IconArrowRight width={14} height={14} />
          </span>
          <span className={s.ctaArrowB}>
            <IconArrowRight width={14} height={14} />
          </span>
        </span>
      </a>
    </aside>
  );
}
