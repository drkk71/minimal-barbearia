import type { ReactNode } from "react";
import { v2Fonts } from "@/components/booking/fonts";
import s from "./panel.module.css";

/** Team panel shell — same obsidian top bar, official "m" mark and v2 fonts as /agendar. */
export function PanelShell({ children }: { children: ReactNode }) {
  return <div data-mode="conversion" className={s.root} style={v2Fonts}>
    <a className={s.skip} href="#conteudo">Pular para o conteúdo</a><div className={s.shell}>
      <header className={s.header}>
        <a className={s.brand} href="/" aria-label="Minimal Barbearia, início">
          {/* eslint-disable-next-line @next/next/no-img-element -- 38px brand mark with reserved size. */}
          <img className={s.mark} src="/images/logo-minimal.png" alt="" width={38} height={38} />
          <span><strong>MINIMAL</strong><small>BARBEARIA · EQUIPE</small></span>
        </a>
        <nav className={s.headerNav} aria-label="Atalhos"><a href="/agendar">Agendar</a></nav>
      </header>
      <main id="conteudo">{children}</main><noscript><p>Ative o JavaScript para operar a agenda e salvar alterações. Seu acesso permanece protegido.</p></noscript>
      <footer><span>Minimal Barbearia · Perdões, MG</span><span>Horários de Perdões/MG · Pagamento presencial</span></footer>
    </div></div>;
}
