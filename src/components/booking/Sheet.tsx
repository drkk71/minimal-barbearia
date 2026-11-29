"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./booking.module.css";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches;

/**
 * Native modal <dialog>: centred window on desktop, bottom-sheet with a draggable grabber on phones.
 * Esc, backdrop click, the close button and a downward drag (>90px, or a quick flick) all close with the exit animation.
 */
export function Sheet({ open, onClose, labelledBy, className, head, children }: {
  open: boolean; onClose: () => void; labelledBy: string; className?: string; head: ReactNode; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      closing.current = false; d.classList.remove(s.closing, s.closingDrag); d.style.transform = ""; d.style.transition = "";
      d.showModal(); d.scrollTop = 0;
      document.body.style.overflow = "hidden";
    } else if (!open && d.open && !closing.current) {
      d.close();
    }
  }, [open]);
  useEffect(() => () => { document.body.style.overflow = ""; }, []);

  function dismiss() {
    const d = ref.current;
    if (!d || !d.open || closing.current) return;
    const finish = () => {
      d.classList.remove(s.closing, s.closingDrag); d.style.transition = ""; d.style.transform = "";
      closing.current = false; d.close();
    };
    if (reduced()) { finish(); return; }
    closing.current = true;
    if (d.style.transform) {
      d.classList.add(s.closingDrag); d.style.transition = "transform 260ms cubic-bezier(.4,0,1,1)"; d.style.transform = "translate3d(0,100%,0)";
      window.setTimeout(finish, 260);
    } else { d.classList.add(s.closing); window.setTimeout(finish, phone() ? 280 : 200); }
  }

  // Drag-to-close on the sheet header (phones only).
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    let id: number | null = null, y0 = 0, dy = 0, t0 = 0, head: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      if (!phone() || closing.current || e.button > 0) return;
      const target = e.target as HTMLElement;
      head = target.closest(`.${s.dialogHead}`);
      if (!head || target.closest("button,a,input")) return;
      id = e.pointerId; y0 = e.clientY; dy = 0; t0 = performance.now();
      d.style.transition = "none"; head.classList.add(s.dragging);
      try { head.setPointerCapture(id); } catch { /* capture is best-effort */ }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const raw = e.clientY - y0;
      dy = raw < 0 ? Math.max(-16, raw * .25) : raw;
      d.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`;
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null; head?.classList.remove(s.dragging);
      const velocity = dy / Math.max(16, performance.now() - t0);
      if (dy > 90 || (dy > 36 && velocity > .7)) dismiss();
      else {
        d.style.transition = reduced() ? "none" : "transform 460ms cubic-bezier(.22,1.28,.36,1)"; d.style.transform = "";
        window.setTimeout(() => { if (!closing.current) d.style.transition = ""; }, 480);
      }
    };
    d.addEventListener("pointerdown", down); d.addEventListener("pointermove", move);
    d.addEventListener("pointerup", end); d.addEventListener("pointercancel", end);
    return () => { d.removeEventListener("pointerdown", down); d.removeEventListener("pointermove", move); d.removeEventListener("pointerup", end); d.removeEventListener("pointercancel", end); };
  }, []);

  return <dialog ref={ref} className={`${s.sheet} ${className ?? ""}`} aria-modal="true" aria-labelledby={labelledBy}
    onCancel={(e) => { e.preventDefault(); dismiss(); }}
    onClose={() => { if (!document.querySelector("dialog[open]")) document.body.style.overflow = ""; onCloseRef.current(); }}
    onClick={(e) => {
      const d = ref.current;
      if (!d || e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
    }}>
    <div className={s.dialogHead}><span className={s.grabber} aria-hidden="true" />{head}
      <button type="button" className={s.close} onClick={dismiss} aria-label="Fechar">×</button>
    </div>
    {children}
  </dialog>;
}
