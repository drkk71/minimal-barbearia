import type { CSSProperties, ReactNode } from "react";

const STAR_PATH = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z";

function Stars() {
  return (
    <span className="review-stars" aria-label="5 de 5 estrelas">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={STAR_PATH} />
        </svg>
      ))}
    </span>
  );
}

const PERKS: Array<{ title: string; icon: ReactNode }> = [
  {
    title: "Horário pontual",
    icon: (
      <svg viewBox="0 0 64 64" fill="none">
        <ellipse cx="32" cy="57" rx="15" ry="2.4" fill="#D8D9DE" />
        <circle cx="18.5" cy="15.5" r="5.2" fill="#0B0B0D" />
        <circle cx="45.5" cy="15.5" r="5.2" fill="#0B0B0D" />
        <path d="M22.5 50.5l-3.2 4.2M41.5 50.5l3.2 4.2" stroke="#0B0B0D" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="32" cy="34" r="19" fill="#0B0B0D" />
        <circle cx="32" cy="34" r="14.6" fill="#FFFFFF" />
        <path d="M44.2 28.4c2.4 7.6-1.4 15.6-8.8 18.6 6.2-.4 11.2-5.8 11.2-13 0-2-.8-4-2.4-5.6z" fill="#D8D9DE" />
        <path d="M32 21.6v3M32 43.4v3M19.6 34h3M41.4 34h3" stroke="#0B0B0D" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M32 34v-8.4M32 34l6.2 3.8" stroke="#0B0B0D" strokeWidth="2.3" strokeLinecap="round" />
        <circle cx="32" cy="34" r="2.1" fill="#0B0B0D" />
        <path d="M17.6 27.6c1.6-4 4.4-7 8.2-8.6" stroke="#FFFFFF" strokeWidth=".95" strokeLinecap="round" opacity=".9" />
        <path d="M15.6 13.6c.8-1.2 2-1.9 3.4-2" stroke="#FFFFFF" strokeWidth=".85" strokeLinecap="round" opacity=".85" />
      </svg>
    ),
  },
  {
    title: "Ambiente climatizado",
    icon: (
      <svg viewBox="0 0 64 64" fill="none">
        <ellipse cx="32" cy="57" rx="17" ry="2.2" fill="#D8D9DE" />
        <rect x="9" y="13" width="46" height="20" rx="6.5" fill="#0B0B0D" />
        <rect x="14.5" y="25.4" width="35" height="3.4" rx="1.7" fill="#FFFFFF" />
        <circle cx="48" cy="18.8" r="1.7" fill="#FFFFFF" />
        <path d="M14.6 18.2h20" stroke="#FFFFFF" strokeWidth=".95" strokeLinecap="round" opacity=".7" />
        <path d="M14 33.6h36" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" />
        <path
          d="M21 38.6c2.4 2.8-2.4 5.2 0 8.2s-2.4 5.2 0 7.6M32 38.6c2.4 2.8-2.4 5.2 0 8.2s-2.4 5.2 0 7.6M43 38.6c2.4 2.8-2.4 5.2 0 8.2s-2.4 5.2 0 7.6"
          stroke="#0B0B0D"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path d="M53 44.5v8M49 48.5h8M50.2 45.7l5.6 5.6M55.8 45.7l-5.6 5.6" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Centro de Perdões",
    icon: (
      <svg viewBox="0 0 64 64" fill="none">
        <path d="M22 40l20 5v14l-20-5z" fill="#D8D9DE" />
        <path d="M7 45l15-5 20 5 15-5v14l-15 5-20-5-15 5z" stroke="#0B0B0D" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M22 40v14M42 45v14" stroke="#0B0B0D" strokeWidth="1.2" />
        <path d="M32 6.5c-7.4 0-12.4 5.4-12.4 12 0 8.6 12.4 22.2 12.4 22.2S44.4 27.1 44.4 18.5c0-6.6-5-12-12.4-12z" fill="#0B0B0D" />
        <circle cx="32" cy="18.4" r="4.6" fill="#FFFFFF" />
        <path d="M23.8 14.6c1.2-3.2 4-5.2 7.2-5.6" stroke="#FFFFFF" strokeWidth=".95" strokeLinecap="round" opacity=".9" />
        <ellipse cx="32" cy="41.6" rx="4.4" ry="1.3" fill="#9CA3AF" />
      </svg>
    ),
  },
  {
    title: "Pagamento presencial",
    icon: (
      <svg viewBox="0 0 64 64" fill="none">
        <ellipse cx="34" cy="57" rx="18" ry="2.2" fill="#D8D9DE" />
        <g transform="rotate(-9 27 25)">
          <rect x="8" y="14" width="38" height="22" rx="4" fill="#FFFFFF" stroke="#0B0B0D" strokeWidth="1.6" />
          <circle cx="27" cy="25" r="4.4" stroke="#0B0B0D" strokeWidth="1.4" />
          <path d="M12.5 18.5h4M37.5 31.5h4" stroke="#0B0B0D" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <rect x="18" y="29" width="38" height="24" rx="5" fill="#0B0B0D" />
        <rect x="18" y="34" width="38" height="4.6" fill="#4A4A4F" />
        <rect x="23" y="42.4" width="8" height="6" rx="1.6" fill="#D8D9DE" />
        <path d="M37 45.4h13" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity=".9" />
        <path d="M22 31.6h15" stroke="#FFFFFF" strokeWidth=".9" strokeLinecap="round" opacity=".6" />
      </svg>
    ),
  },
];

const REVIEWS = [
  { text: "“QUALIDADE E EXCELÊNCIA!”", author: "Leonardo H. de Jesus" },
  { text: "“melhor da cidade, muito diferenciado!”", author: "Lucas Dos Santos Silva" },
];

/** Fold 4 · Espaço & Avaliações — cinematic studio frame, 4 illustrated perks, review rail. */
export function ExperienceSection() {
  return (
    <section className="fold-espaco" id="espaco" aria-labelledby="espaco-title">
      <div className="container">
        <div className="section-head-split" data-reveal suppressHydrationWarning>
          <div>
            <span className="eyebrow">03 · ESPAÇO &amp; AVALIAÇÕES</span>
            <h2 className="section-h2" id="espaco-title">
              Conforto de estúdio. Nota 5.0 em Perdões.
            </h2>
          </div>
          <p className="lead">Pontual, silencioso e impecável do início ao fim.</p>
        </div>

        <figure className="espaco-cinema" data-reveal suppressHydrationWarning>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/espaco-minimal.png"
            alt="Ambiente interno da barbearia em estética monocromática minimalista"
            width={1408}
            height={768}
            loading="lazy"
          />
          <figcaption className="espaco-cinema-cap">
            <span className="espaco-photo-badge">Centro · Perdões/MG</span>
            <span className="espaco-rating-chip" aria-label="Nota 5.0 de 5 no AppBarber">
              <strong className="tabular">5.0</strong>
              <span className="mini-stars" aria-hidden="true">
                ★★★★★
              </span>
            </span>
          </figcaption>
        </figure>

        <ul className="espaco-perks" aria-label="Diferenciais do espaço">
          {PERKS.map((perk, i) => (
            <li
              key={perk.title}
              className="perk-card"
              data-reveal
              style={{ "--stagger": i } as CSSProperties}
              suppressHydrationWarning
            >
              <span className="perk-medal" aria-hidden="true">
                {perk.icon}
              </span>
              <span className="perk-title">{perk.title}</span>
            </li>
          ))}
        </ul>

        <div
          className="reviews-rail"
          role="region"
          aria-label="Avaliações reais de clientes no AppBarber"
          tabIndex={0}
          data-reveal
          suppressHydrationWarning
        >
          <article className="review-card is-score">
            <span className="review-score tabular">5.0</span>
            <Stars />
            <span className="review-meta">Média real · AppBarber</span>
          </article>

          {REVIEWS.map((review) => (
            <blockquote className="review-card" key={review.author}>
              <Stars />
              <p className="review-text">{review.text}</p>
              <footer className="review-author">
                <strong>{review.author}</strong>
                <span>AppBarber</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
