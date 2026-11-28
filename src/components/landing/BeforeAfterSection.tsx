"use client";

/* Fold 6 Reference Note:
 * Inspiration: Interactive image mask/comparison slider (anti-ai-slop-sections §4.5 + DESIGN.md Fold 6).
 * Move: Obsidian #0A0A0A ground breaking from Graphite Fold 5; asymmetric 5/7 split with pointer-captured
 *       touch slider + native keyboard-accessible range slider and mandatory honest origin labels.
 */

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { IconArrowRight, IconSlidersHorizontal } from "./Icons";
import s from "./landing.module.css";

interface ComparisonPair {
  id: "par-1" | "par-2";
  tabLabel: string;
  transparencyLabel: string;
  beforeSrc: string;
  afterSrc: string;
  beforeMarker: string;
  afterMarker: string;
  beforeAlt: string;
  afterAlt: string;
  extraNote?: string;
}

const PAIRS: ComparisonPair[] = [
  {
    id: "par-1",
    tabLabel: "Demonstração 1",
    transparencyLabel: "Demonstração ilustrativa gerada por IA",
    beforeSrc: "/images/antes-depois-1-antes.png",
    afterSrc: "/images/antes-depois-1-depois.png",
    beforeMarker: "Antes",
    afterMarker: "Depois",
    beforeAlt: "Homem fictício com cabelo e barba crescidos — ilustração gerada por IA",
    afterAlt: "O mesmo homem fictício com degradê e barba contornada — ilustração gerada por IA",
  },
  {
    id: "par-2",
    tabLabel: "Demonstração 2",
    transparencyLabel: "Prévia provisória — tratamento de imagem",
    beforeSrc: "/images/antes-depois-2-antes.png",
    afterSrc: "/images/antes-depois-2-depois.png",
    beforeMarker: "Original",
    afterMarker: "Tratada",
    beforeAlt: "Homem fictício em retrato 3/4 — imagem gerada por IA",
    afterAlt: "A mesma imagem com ajuste de cor e contraste — prévia provisória",
    extraNote: "Este par mostra apenas ajuste de imagem, não um corte.",
  },
];

export function BeforeAfterSection() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [position, setPosition] = useState<number>(50);
  const [dragging, setDragging] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const pair = PAIRS[activeIndex] ?? PAIRS[0];

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.round(Math.min(100, Math.max(0, raw))));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      setDragging(false);
    }
  };

  return (
    <section
      id="antes-depois"
      className={`${s.section} ${s.sectionObsidian}`}
      aria-labelledby="antes-depois-heading"
    >
      <div className={s.container}>
        <div className={s.compareLayout}>
          <div className={`${s.compareContent} ${s.reveal}`} data-reveal="">
            <div>
              <p className={s.eyebrow}>COMPARATIVO</p>
              <h2 id="antes-depois-heading" className={s.displayLg}>
                Compare detalhes de acabamento.
              </h2>
            </div>

            <p className={s.sectionHeadCopy}>
              Arraste a barra para comparar contorno e acabamento. As imagens abaixo são
              demonstrações — as fotos de atendimentos reais da casa entram aqui assim que forem
              publicadas.
            </p>

            <div className={s.compareTabs} role="tablist" aria-label="Selecionar par comparativo">
              {PAIRS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  aria-controls="comparativo-palco"
                  className={s.tabPill}
                  onClick={() => {
                    setActiveIndex(idx);
                    setPosition(50);
                  }}
                >
                  {item.tabLabel}
                </button>
              ))}
            </div>

            {pair.extraNote && <p className={s.compareNote}>{pair.extraNote}</p>}

            <a
              href="/agendar"
              className={`${s.cta} ${s.ctaPillArrow}`}
              data-magnetic="true"
            >
              <span>Agendar meu horário</span>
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

          <div
            id="comparativo-palco"
            role="tabpanel"
            className={s.compareStageWrap}
          >
            <div
              ref={stageRef}
              className={s.compareStage}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {/* Base layer: After / Treated image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pair.afterSrc}
                alt={pair.afterAlt}
                width={1086}
                height={1448}
                className={s.compareImgBase}
                draggable={false}
              />

              {/* Clipped overlay layer: Before / Original image */}
              <div
                className={s.compareClip}
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pair.beforeSrc}
                  alt={pair.beforeAlt}
                  width={1086}
                  height={1448}
                  className={s.compareImgOverlay}
                  draggable={false}
                />
              </div>

              {/* Mandatory visible transparency label */}
              <div className={s.compareTransparencyTag}>
                <span className={s.compareTransparencyBadge}>{pair.transparencyLabel}</span>
              </div>

              {/* Corner markers */}
              <span className={s.compareCornerLeft} aria-hidden="true">
                {pair.beforeMarker}
              </span>
              <span className={s.compareCornerRight} aria-hidden="true">
                {pair.afterMarker}
              </span>

              {/* Visual brass divider & 44px handle */}
              <div
                className={s.compareDivider}
                style={{ left: `${position}%` }}
                aria-hidden="true"
              >
                <div className={s.compareKnob}>
                  <IconSlidersHorizontal width={18} height={18} />
                </div>
              </div>
            </div>

            {/* Native keyboard & touch accessible slider */}
            <div className={s.compareRangeRow}>
              <span className={`${s.mono} ${s.compareHint}`}>{pair.beforeMarker}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={position}
                aria-label="Comparar antes e depois"
                aria-valuetext={`${position}% da imagem antes visível`}
                className={s.compareRangeInput}
                onChange={(event) => setPosition(Number(event.target.value))}
              />
              <span className={`${s.mono} ${s.compareHint}`}>{pair.afterMarker}</span>
            </div>
            <p className={s.compareHint}>Arraste para comparar</p>
          </div>
        </div>
      </div>
    </section>
  );
}
