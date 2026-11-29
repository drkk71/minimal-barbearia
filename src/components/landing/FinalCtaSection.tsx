import Link from "next/link";

/** Final CTA panel — animated chrome conic border (@property --cta-angle). */
export function FinalCtaSection() {
  return (
    <section className="fold-final-cta" aria-labelledby="cta-final-title">
      <div className="container">
        <div className="final-cta-panel" data-reveal suppressHydrationWarning>
          <span className="eyebrow">AGENDAMENTO ONLINE</span>
          <h2 className="section-h2" id="cta-final-title">
            Escolha seu horário e garanta sua cadeira.
          </h2>
          <p className="lead">Thiago ou Gustavo, em poucos toques.</p>
          <div className="final-cta-actions">
            <Link className="cta cta-chrome-primary" href="/agendar">
              Reservar meu horário agora
            </Link>
            <Link className="cta cta-conic-chrome" href="/minha-conta">
              Acessar Minha Conta
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
