import type { CSSProperties } from "react";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";

/** Typography of the approved v2 (obsidian) surfaces: /agendar, /entrar, /minha-conta and /painel. */
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const ui = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "600"], display: "swap", preload: false });

export const v2Fonts = {
  fontFamily: `${ui.style.fontFamily}, system-ui, sans-serif`,
  "--v2-display": `${display.style.fontFamily}, Georgia, serif`,
  "--v2-ui": `${ui.style.fontFamily}, system-ui, sans-serif`,
  "--v2-mono": `${mono.style.fontFamily}, ui-monospace, monospace`,
} as CSSProperties;
