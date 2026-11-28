/* Fold 9 Reference Note:
 * Inspiration: Hodiie Fold 10 + Blade & Co. contrasted obsidian/pitch footer with brass hairline divider.
 * Move: Pitch #050505 ground with top brass hairline contrasting against Fold 8; 4 structured columns verbatim.
 */

import s from "./landing.module.css";
import { INSTAGRAM_URL, PHONE_DISPLAY, PHONE_HREF } from "./types";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={s.footer} aria-label="Rodapé">
      <div className={s.container}>
        <div className={s.footerGrid}>
          <div>
            <div className={s.footerBrandRow}>
              <span className={s.brandMark}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-minimal.png"
                  alt="Logo da Minimal Barbearia"
                  width={36}
                  height={36}
                  loading="lazy"
                />
              </span>
              <span className={s.footerWordmark}>MINIMAL BARBEARIA</span>
            </div>
            <p className={s.footerText}>Corte preciso. Visual sem excesso.</p>
          </div>

          <div>
            <h3 className={s.footerHeading}>NAVEGAR</h3>
            <ul className={s.footerList}>
              <li>
                <a href="/agendar" className={s.footerLink}>
                  Agendar horário
                </a>
              </li>
              <li>
                <a href="/minha-conta" className={s.footerLink}>
                  Minha conta
                </a>
              </li>
              <li>
                <a href="/painel" className={s.footerLink}>
                  Área da equipe
                </a>
              </li>
              <li>
                <a href="#servicos" className={s.footerLink}>
                  Serviços
                </a>
              </li>
              <li>
                <a href="#pacotes" className={s.footerLink}>
                  Pacotes
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={s.footerHeading}>VISITE</h3>
            <ul className={s.footerList}>
              <li className={s.footerText}>Rua Fernão Dias, 308A — Centro</li>
              <li className={s.footerText}>Perdões/MG · CEP 37260-000</li>
              <li className={s.footerText}>Perto do CB Supermercados</li>
              <li>
                <a href={PHONE_HREF} className={s.footerLink}>
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.footerLink}
                >
                  @minimalbarbearia
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={s.footerHeading}>FUNCIONAMENTO</h3>
            <ul className={s.footerList}>
              <li className={s.footerText}>Seg–Sex · 08:00 às 20:00</li>
              <li className={s.footerText}>Sáb · 08:00 às 18:00</li>
              <li className={s.footerText}>Dom · Fechado</li>
              <li className={s.footerText}>
                Pagamento na barbearia: dinheiro, Pix, débito e crédito.
              </li>
            </ul>
          </div>
        </div>

        <div className={s.footerBottom}>
          <span>© {currentYear} Minimal Barbearia · Perdões/MG</span>
          <span>
            Imagens de ambiente e comparativos são ilustrativos até a publicação de fotos reais do
            espaço.
          </span>
        </div>
      </div>
    </footer>
  );
}
