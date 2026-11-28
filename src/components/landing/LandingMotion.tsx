"use client";

import { useEffect, useRef } from "react";
import s from "./landing.module.css";

/**
 * Lightweight, reduced-motion-safe motion engine for Landing Page (/):
 * 1. Top scroll-progress brass hairline (rAF + passive scroll)
 * 2. Progressive below-the-fold reveal via IntersectionObserver (never hides
 *    above-the-fold or no-JS content, with a 1500ms safety watchdog)
 * 3. Subtle fine-pointer magnetic offset (±5px) on [data-magnetic="true"] CTAs
 */
export function LandingMotion() {
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const docEl = document.documentElement;

    if (prefersReduced) {
      docEl.classList.remove("minimal-motion-ready");
      return;
    }

    // Reveal helper: instantly reveals any node entering OR scrolled past viewport
    const revealVisibleOrPassed = () => {
      const remaining = document.querySelectorAll<HTMLElement>('[data-reveal-state="hidden"]');
      for (const node of remaining) {
        const rect = node.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.08) {
          node.setAttribute("data-reveal-state", "visible");
          observer?.unobserve(node);
        }
      }
    };

    // 1. Scroll progress hairline + sync reveal on fast jumps (direct DOM write in rAF)
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressRef.current;
      if (bar) {
        const scrollTop = window.scrollY || docEl.scrollTop;
        const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      revealVisibleOrPassed();
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    // 2. Progressive reveal for below-the-fold elements only
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const viewportCutoff = window.innerHeight * 0.92;
    const hiddenNodes: HTMLElement[] = [];

    for (const node of revealNodes) {
      const rect = node.getBoundingClientRect();
      if (rect.top > viewportCutoff) {
        node.setAttribute("data-reveal-state", "hidden");
        hiddenNodes.push(node);
      } else {
        node.setAttribute("data-reveal-state", "visible");
      }
    }

    docEl.classList.add("minimal-motion-ready");

    let observer: IntersectionObserver | null = null;
    if (hiddenNodes.length > 0 && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.setAttribute("data-reveal-state", "visible");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: "0px 0px -4% 0px" },
      );
      for (const node of hiddenNodes) {
        observer.observe(node);
      }
    } else {
      for (const node of hiddenNodes) {
        node.setAttribute("data-reveal-state", "visible");
      }
    }

    updateProgress();

    // Safety watchdog: ensure no element can remain hidden if observer fails on jump
    const watchdog = window.setInterval(() => {
      revealVisibleOrPassed();
      if (document.querySelectorAll('[data-reveal-state="hidden"]').length === 0) {
        window.clearInterval(watchdog);
      }
    }, 500);

    // 3. Subtle magnetic micro-interaction on fine pointers only
    const cleanups: Array<() => void> = [];
    if (!isCoarsePointer) {
      const magneticEls = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic="true"]'));
      for (const el of magneticEls) {
        const onMove = (ev: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const dx = ((ev.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
          const dy = ((ev.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 4;
          el.style.setProperty("--mx", `${Math.max(-5, Math.min(5, dx)).toFixed(2)}px`);
          el.style.setProperty("--my", `${Math.max(-4, Math.min(4, dy)).toFixed(2)}px`);
        };
        const onLeave = () => {
          el.style.setProperty("--mx", "0px");
          el.style.setProperty("--my", "0px");
        };
        el.addEventListener("mousemove", onMove, { passive: true });
        el.addEventListener("mouseleave", onLeave, { passive: true });
        cleanups.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
        });
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.clearInterval(watchdog);
      docEl.classList.remove("minimal-motion-ready");
      for (const fn of cleanups) fn();
    };
  }, []);

  return <div ref={progressRef} className={s.scrollProgress} aria-hidden="true" />;
}
