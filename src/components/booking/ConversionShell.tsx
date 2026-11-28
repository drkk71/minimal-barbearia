import type { CSSProperties, ReactNode } from "react";
import { Inter, Syne, JetBrains_Mono } from "next/font/google";
import s from "./conversion.module.css";

const body = Inter({ subsets: ["latin"], display: "swap" });
const display = Syne({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", preload: false });

export function ConversionShell({ children }: { children: ReactNode }) {
  return <div data-mode="conversion" className={s.root} style={{ fontFamily: body.style.fontFamily, "--font-display": display.style.fontFamily, "--font-mono": mono.style.fontFamily } as CSSProperties}>
    <a href="#conteudo" className={s.skip}>Pular para o conteúdo</a>
    <div className={s.shell}>
      <header className={s.header}><a href="/" className={s.brand} aria-label="Minimal Barbearia, início">MINIMAL<span className={s.meta}> / BARBEARIA</span></a>
        <nav aria-label="Navegação do cliente" className={s.nav}><a className={s.link} href="/minha-conta">Minha conta</a></nav>
      </header>
      <main id="conteudo">{children}</main>
      <noscript><p className={s.notice}>Ative o JavaScript para consultar horários e agendar. Minimal Barbearia — Rua Fernão Dias, 308A, Perdões/MG. Telefone: (35) 99881-0820.</p></noscript>
    </div>
  </div>;
}
