import type { ReactNode } from "react";
import { TopBar } from "./TopBar";
import { v2Fonts } from "./fonts";
import b from "./booking.module.css";
import s from "./conversion.module.css";

/** Obsidian shell for /entrar and /minha-conta: same top bar, tokens and fonts as /agendar. */
export function ConversionShell({ children, accountHref = "/minha-conta", accountLabel = "Minha Conta" }: { children: ReactNode; accountHref?: string; accountLabel?: string }) {
  return <div className={`${b.root} ${s.root ?? ""}`} style={v2Fonts}>
    <a href="#conteudo" className={b.srOnly}>Pular para o conteúdo</a>
    <TopBar accountHref={accountHref} accountLabel={accountLabel} />
    <main id="conteudo" className={s.main}>{children}</main>
    <noscript><p className={b.notice}>Ative o JavaScript para acessar sua conta. Minimal Barbearia — Rua Fernão Dias, 308A, Perdões/MG. Telefone: (35) 99881-0820.</p></noscript>
    <footer className={b.footer}><span>Minimal Barbearia · Perdões, MG</span><span>Pagamento presencial na barbearia · Sem cobrança online</span></footer>
  </div>;
}
