import Link from "next/link";

/** Footer — closing black, wordmark bleed, real links (/agendar, /minha-conta, /entrar, /painel). */
export function Footer() {
  return (
    <footer className="site-footer" aria-label="Rodapé Minimal Barbearia">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <a className="brand-link" href="#hero" style={{ marginBottom: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo-minimal.png" alt="Logo Minimal Barbearia" className="brand-logo" width={34} height={34} />
              <span className="brand-wordmark">MINIMAL BARBEARIA</span>
            </a>
            <p className="lead" style={{ fontSize: 14, maxWidth: "34ch" }}>
              Rua Fernão Dias, 308A — Centro, Perdões/MG · CEP 37260-000 (perto do CB Supermercados).
            </p>
          </div>

          <div className="footer-col">
            <h3>Navegação</h3>
            <ul className="footer-links">
              <li>
                <Link href="/agendar">Agendar horário</Link>
              </li>
              <li>
                <Link href="/minha-conta">Minha Conta</Link>
              </li>
              <li>
                <Link href="/entrar">Entrar</Link>
              </li>
              <li>
                <a href="#profissionais">Profissionais</a>
              </li>
              <li>
                <a href="#pacotes">Pacotes 30 dias</a>
              </li>
              <li>
                <Link href="/painel" prefetch={false}>
                  Painel da Equipe
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Atendimento</h3>
            <ul className="footer-links tabular">
              <li>Segunda a Sexta: 08:00 às 20:00</li>
              <li>Sábado: 08:00 às 18:00</li>
              <li>Domingo: Fechado</li>
              <li>Telefone: (35) 99881-0820</li>
              <li>Instagram: @minimalbarbearia</li>
            </ul>
          </div>
        </div>

        <div className="footer-wordmark-bleed" aria-hidden="true">
          MINIMAL
        </div>

        <div className="footer-bottom">
          <span>© 2026 Minimal Barbearia · Perdões/MG</span>
          <span>Pagamento presencial · Dinheiro · Pix · Débito · Crédito</span>
        </div>
      </div>
    </footer>
  );
}
