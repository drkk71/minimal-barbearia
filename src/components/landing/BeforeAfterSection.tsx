import Link from "next/link";

/** Fold 3 · Antes e Depois — dark rounded stage, two identical 4:5 plates side by side. */
export function BeforeAfterSection() {
  return (
    <section className="fold-antes-depois" id="antes-depois" data-surface="light" aria-labelledby="antes-depois-title">
      <div className="container">
        <div className="ba-stage" data-reveal suppressHydrationWarning>
          <div className="ba-head">
            <div>
              <span className="eyebrow">02 · TRANSFORMAÇÃO</span>
              <h2 className="section-h2" id="antes-depois-title">
                Precisão que se vê.
              </h2>
            </div>
            <p className="lead">Do primeiro traço ao último detalhe. Um acabamento que muda a presença.</p>
          </div>
          <div className="ba-pair">
            <figure className="ba-plate">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/v2/antes-corte-color.png"
                alt="Antes do corte: cabelo e barba em seu estado inicial"
                width={1122}
                height={1402}
                loading="lazy"
              />
              <figcaption>
                <span className="ba-pill">01 · Antes</span>
              </figcaption>
            </figure>
            <figure className="ba-plate">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/v2/depois-corte-color.png"
                alt="Depois do corte: fade lateral, topo texturizado e barba alinhada, rosto inteiro"
                width={1122}
                height={1402}
                loading="lazy"
              />
              <figcaption>
                <span className="ba-pill is-after">02 · Depois</span>
              </figcaption>
            </figure>
          </div>
          <div className="ba-foot">
            <ul className="ba-finish" aria-label="Ficha de acabamento">
              <li>Fade lateral limpo</li>
              <li>Topo texturizado</li>
              <li>Barba à navalha</li>
            </ul>
            <Link className="cta cta-chrome-primary" href="/agendar">
              Quero agendar meu corte
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
