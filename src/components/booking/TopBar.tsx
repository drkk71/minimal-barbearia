import s from "./booking.module.css";

/** Obsidian top bar shared by /agendar, /entrar and /minha-conta: back to the landing, official "m" mark, account shortcut. */
export function TopBar({ accountHref, accountLabel = "Minha Conta" }: { accountHref: string; accountLabel?: string }) {
  return <header className={s.top}>
    <a className={s.back} href="/">Voltar ao início</a>
    <a className={s.brand} href="/" aria-label="Minimal Barbearia, início">
      {/* eslint-disable-next-line @next/next/no-img-element -- 40px brand mark with reserved size. */}
      <img className={s.mark} src="/images/logo-minimal.png" alt="" width={40} height={40} />
      <span><strong>MINIMAL</strong><small>BARBEARIA · PERDÕES</small></span>
    </a>
    <a className={s.account} href={accountHref}>{accountLabel}</a>
  </header>;
}
