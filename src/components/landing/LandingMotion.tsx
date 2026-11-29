"use client";

import { useEffect } from "react";
import { REVEAL_BOOT_SCRIPT, type RevealRoot } from "./reveal-boot";

/**
 * Client-side motion of the LP v2: boots the reveal when the inline script did not
 * run (client-side navigation back to "/") and wires the magnetic primary CTA
 * (desktop fine pointer only, reduced-motion safe). Renders nothing.
 */
export function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector<RevealRoot>(".lp-v2");
    if (!root) return;

    if (!root.__lpv2Reveal) {
      // Same source as the inline boot script (single source of truth).
      new Function(REVEAL_BOOT_SCRIPT)();
    }

    const cleanups: Array<() => void> = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!reducedMotion && finePointer) {
      root.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((btn) => {
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 6;
          const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 4;
          btn.style.setProperty("--mx", `${dx.toFixed(2)}px`);
          btn.style.setProperty("--my", `${dy.toFixed(2)}px`);
        };
        const leave = () => {
          btn.style.setProperty("--mx", "0px");
          btn.style.setProperty("--my", "0px");
        };
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      root.__lpv2Reveal?.();
      root.__lpv2Reveal = undefined;
    };
  }, []);

  return null;
}
