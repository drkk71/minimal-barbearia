import type { CSSProperties, ReactNode } from "react";
import { Inter, Syne, JetBrains_Mono } from "next/font/google";
import s from "./panel.module.css";
const body = Inter({ subsets: ["latin"], display: "swap" });
const display = Syne({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", preload: false });
export function PanelShell({ children }: { children: ReactNode }) {
  return <div data-mode="conversion" className={s.root} style={{ fontFamily: body.style.fontFamily, "--font-display": display.style.fontFamily, "--font-mono": mono.style.fontFamily } as CSSProperties}>
    <a className={s.skip} href="#conteudo">Pular para o conteúdo</a><div className={s.shell}>
      <header className={s.header}><a className={s.brand} href="/">MINIMAL<span>BARBEARIA / EQUIPE</span></a><a href="/minha-conta">Minha conta</a></header>
      <main id="conteudo">{children}</main><noscript><p>Ative o JavaScript para operar a agenda e salvar alterações. Seu acesso permanece protegido.</p></noscript>
      <footer>Minimal Barbearia · Perdões, MG <span>Horários em America/Sao_Paulo · Pagamento presencial</span></footer>
    </div></div>;
}
