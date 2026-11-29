import Link from "next/link";
import type { CSSProperties } from "react";

/** Fold 6 · Localização & Horários — illustrated medallions, payment tiles, schedule board, map card. */
export function LocationSection() {
  return (
    <section className="fold-localizacao" data-surface="light" id="horarios" aria-labelledby="localizacao-title">
      <div className="container loc-grid">
        <div data-reveal suppressHydrationWarning>
          <span className="eyebrow">05 · LOCALIZAÇÃO &amp; HORÁRIOS</span>
          <h2 className="section-h2" id="localizacao-title">
            No centro de Perdões, no seu horário.
          </h2>

          <div className="loc-details">
            <div className="loc-item">
              <span className="loc-medal" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <ellipse cx="32" cy="55" rx="11" ry="2.6" fill="#D8D9DE" />
                  <path d="M32 7c-9.4 0-15.6 6.8-15.6 15.2 0 11 15.6 29.4 15.6 29.4s15.6-18.4 15.6-29.4C47.6 13.8 41.4 7 32 7z" fill="#0B0B0D" />
                  <circle cx="32" cy="22" r="6" fill="#FFFFFF" />
                  <path d="M21.6 17.4c1.6-4.2 5.2-7 9.4-7.4" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity=".9" />
                </svg>
              </span>
              <div>
                <span className="loc-v">Rua Fernão Dias, 308A — Centro, Perdões/MG</span>
                <span className="loc-sub">Perto do CB Supermercados · CEP 37260-000</span>
              </div>
            </div>

            <div className="loc-item">
              <span className="loc-medal" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <ellipse cx="32" cy="57" rx="12" ry="2.4" fill="#D8D9DE" />
                  <rect x="20" y="6" width="24" height="46" rx="6.5" fill="#0B0B0D" />
                  <rect x="23.4" y="12" width="17.2" height="30" rx="2.4" fill="#FFFFFF" />
                  <path d="M26.6 19h10.8M26.6 24h7" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
                  <rect x="26.6" y="29.4" width="10.8" height="7.6" rx="3.8" fill="#0B0B0D" />
                  <circle cx="32" cy="47" r="1.9" fill="#FFFFFF" />
                  <path d="M23.2 9.4h6" stroke="#FFFFFF" strokeWidth=".9" strokeLinecap="round" opacity=".7" />
                </svg>
              </span>
              <div>
                <span className="loc-v tabular">(35) 99881-0820</span>
                <span className="loc-sub">@minimalbarbearia</span>
              </div>
            </div>
          </div>

          <ul className="pay-tiles" aria-label="Pagamento 100% presencial">
            <li className="pay-tile">
              <span className="pay-medal" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <path d="M32 9l9.6 9.6L32 28.2l-9.6-9.6z" fill="#0B0B0D" />
                  <path d="M32 35.8l9.6 9.6L32 55l-9.6-9.6z" fill="#0B0B0D" />
                  <path d="M18.6 22.4l9.6 9.6-9.6 9.6L9 32z" fill="#0B0B0D" />
                  <path d="M45.4 22.4L55 32l-9.6 9.6-9.6-9.6z" fill="#9CA3AF" />
                  <path d="M27 14l3.6-3.6" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity=".9" />
                </svg>
              </span>
              <span className="pay-name">Pix</span>
            </li>
            <li className="pay-tile">
              <span className="pay-medal" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <rect x="9" y="17" width="46" height="30" rx="6" fill="#0B0B0D" />
                  <rect x="9" y="23.6" width="46" height="5.6" fill="#4A4A4F" />
                  <rect x="15" y="34" width="10" height="7.6" rx="2" fill="#D8D9DE" />
                  <path d="M32 38h16" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity=".9" />
                  <path d="M14 20.4h18" stroke="#FFFFFF" strokeWidth=".9" strokeLinecap="round" opacity=".6" />
                </svg>
              </span>
              <span className="pay-name">
                Cartão<small>Débito · Crédito</small>
              </span>
            </li>
            <li className="pay-tile">
              <span className="pay-medal" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <rect x="12" y="13" width="42" height="24" rx="4" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="1.6" transform="rotate(-8 33 25)" />
                  <rect x="8" y="24" width="46" height="26" rx="4.4" fill="#0B0B0D" />
                  <circle cx="31" cy="37" r="6.4" fill="#FFFFFF" />
                  <path
                    d="M31 33.6v6.8M29 35.4c0-1 .9-1.6 2-1.6s2 .6 2 1.6-.9 1.4-2 1.6-2 .6-2 1.6.9 1.6 2 1.6 2-.6 2-1.6"
                    stroke="#0B0B0D"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <circle cx="15.4" cy="37" r="2" fill="#9CA3AF" />
                  <circle cx="46.6" cy="37" r="2" fill="#9CA3AF" />
                </svg>
              </span>
              <span className="pay-name">Dinheiro</span>
            </li>
          </ul>
          <p className="pay-note">Pagamento 100% presencial</p>

          <div className="loc-actions">
            <Link className="cta cta-chrome-primary" href="/agendar">
              Agendar horário
            </Link>
          </div>
        </div>

        <div className="loc-right-stack" data-reveal style={{ "--stagger": 2 } as CSSProperties} suppressHydrationWarning>
          <div className="horarios-board" aria-label="Horários de funcionamento da Minimal Barbearia">
            <div className="horarios-head">
              <span className="loc-medal is-small" aria-hidden="true">
                <svg viewBox="0 0 64 64" fill="none">
                  <circle cx="32" cy="33" r="22" fill="#0B0B0D" />
                  <circle cx="32" cy="33" r="17" fill="#FFFFFF" />
                  <path d="M45.8 26.6c2.8 8.8-1.6 18-10.2 21.6 7.2-.4 13-6.6 13-15.2 0-2.4-1-4.6-2.8-6.4z" fill="#D8D9DE" />
                  <path d="M32 18.6v3.4M32 44v3.4M17.6 33H21M43 33h3.4" stroke="#0B0B0D" strokeWidth="1.8" strokeLinecap="round" />
                  <path d="M32 33v-9.6M32 33l7 4.4" stroke="#0B0B0D" strokeWidth="2.6" strokeLinecap="round" />
                  <circle cx="32" cy="33" r="2.4" fill="#0B0B0D" />
                </svg>
              </span>
              <span>Horário de funcionamento</span>
            </div>
            <div className="horarios-row">
              <div className="horarios-day">
                Segunda
                <br />a Sexta
              </div>
              <div className="horarios-time tabular">
                <span>08:00 às 20:00</span>
              </div>
            </div>
            <div className="horarios-row">
              <div className="horarios-day">Sábado</div>
              <div className="horarios-time tabular">
                <span>08:00 às 18:00</span>
              </div>
            </div>
            <div className="horarios-row">
              <div className="horarios-day">Domingo</div>
              <div className="horarios-time">
                <span>Fechado</span>
              </div>
            </div>
            <div className="horarios-promo-foot">
              <span>Seg–Qua: até 20% OFF</span>
              <span>Qui–Sáb: valor padrão</span>
            </div>
          </div>

          <div className="map-card">
            <svg className="map-grid-bg" viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <g stroke="#27272A" strokeWidth="1">
                <line x1="0" y1="48" x2="640" y2="48" />
                <line x1="0" y1="112" x2="640" y2="112" />
                <line x1="0" y1="176" x2="640" y2="176" />
                <line x1="110" y1="0" x2="110" y2="240" />
                <line x1="260" y1="0" x2="260" y2="240" />
                <line x1="420" y1="0" x2="420" y2="240" />
                <line x1="540" y1="0" x2="540" y2="240" />
              </g>
              <path d="M0 148 L220 112 L420 112 L640 78" stroke="#D4D4D8" strokeWidth="2" strokeOpacity="0.45" fill="none" />
              <path d="M260 0 L260 240" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.28" fill="none" />
              <circle cx="320" cy="112" r="30" fill="none" stroke="#FFFFFF" strokeOpacity="0.24" strokeDasharray="4 4" />
              <ellipse cx="320" cy="113" rx="9" ry="3" fill="#FFFFFF" fillOpacity="0.22" />
              <path d="M320 64c-12 0-20 8.6-20 19.4 0 14 20 29.6 20 29.6s20-15.6 20-29.6C340 72.6 332 64 320 64z" fill="#FFFFFF" />
              <circle cx="320" cy="83" r="7" fill="#0C0C0E" />
            </svg>

            <div className="map-card-top">
              <span className="map-pin-badge">
                <span className="map-pin-dot" aria-hidden="true" />
                <span>Minimal Barbearia · Centro</span>
              </span>
            </div>

            <div className="map-card-bottom">
              <strong>Rua Fernão Dias, 308A — Perdões/MG</strong>
              <a
                className="cta cta-glass"
                style={{ minHeight: 44, padding: "0 18px", fontSize: 13 }}
                href="https://www.google.com/maps?q=-21.09706497,-45.09000778"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver rota no mapa
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
