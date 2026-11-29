"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: "Como funciona o pagamento?",
    a: "O pagamento é 100% presencial na barbearia, após o atendimento. Aceitamos Dinheiro, Pix, Cartão de Débito e Cartão de Crédito. Nada é cobrado online no momento da reserva.",
  },
  {
    q: "Como funciona a promoção de Segunda a Quarta?",
    a: "De segunda a quarta-feira, os 5 principais serviços recebem de 8% a 20% de desconto, conforme o serviço, automaticamente ao escolher a data no agendamento. De quinta a sábado vigora o valor padrão de tabela.",
  },
  {
    q: "Como ativo e utilizo os pacotes de 30 dias?",
    a: "Você adquire o pacote presencialmente na barbearia e o Thiago ativa os 4 créditos no sistema. Depois, ao reservar pelo site, basta usar seu crédito disponível e acompanhar o saldo e a data de validade em Minha Conta.",
  },
  {
    q: "Preciso criar conta antes de ver os horários livres?",
    a: "Não. Você escolhe serviço, barbeiro (Thiago, Gustavo ou qualquer disponível), data e horário livre primeiro. O login ou cadastro rápido só aparece no passo final para confirmar sua cadeira.",
  },
  {
    q: "Posso cancelar ou remarcar pelo celular?",
    a: "Sim. Acessando Minha Conta você visualiza seus próximos agendamentos, pode remarcar para outro horário disponível ou cancelar em poucos toques.",
  },
  {
    q: "Onde fica a Minimal Barbearia?",
    a: "A Minimal Barbearia fica na Rua Fernão Dias, 308A — Centro, Perdões/MG.",
  },
  {
    q: "Quais são os horários de funcionamento?",
    a: "Funcionamos de segunda a sexta, das 08h às 20h, e sábado, das 08h às 18h. De segunda a quarta, os 5 serviços principais recebem de 8% a 20% de desconto, conforme o serviço, automaticamente no agendamento.",
  },
];

/** Exclusive animated accordion: opening one answer closes the previous one. */
export function FaqSection() {
  const [active, setActive] = useState<number | null>(0);
  // Without JS every answer stays readable; the collapse only applies once hydrated.
  const [ready, setReady] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // classList (not className) so the reveal's .is-visible on this node is preserved.
    listRef.current?.classList.add("faq-ready");
    setReady(true);
  }, []);

  return (
    <section className="fold-faq" id="faq" aria-labelledby="faq-title">
      <div className="container faq-layout">
        <div className="faq-sticky" data-reveal suppressHydrationWarning>
          <span className="eyebrow">06 · DÚVIDAS DIRETAS</span>
          <h2 className="section-h2" id="faq-title">Dúvidas diretas antes de agendar.</h2>
        </div>

        <div
          className="faq-list"
          data-reveal
          style={{ "--stagger": 1 } as CSSProperties}
          ref={listRef}
          suppressHydrationWarning
        >
          {FAQ.map((item, i) => {
            const n = i + 1;
            const isActive = active === i;
            return (
              <div className={`faq-item${isActive ? " is-active" : ""}`} key={item.q}>
                <h3>
                  <button
                    type="button"
                    className="faq-trigger"
                    id={`faq-question-${n}`}
                    aria-expanded={isActive}
                    aria-controls={`faq-panel-${n}`}
                    onClick={() => setActive(isActive ? null : i)}
                  >
                    <span className="faq-number" aria-hidden="true">
                      {String(n).padStart(2, "0")}
                    </span>
                    <span>{item.q}</span>
                    <span className="faq-plus" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  className="faq-panel"
                  id={`faq-panel-${n}`}
                  role="region"
                  aria-labelledby={`faq-question-${n}`}
                  inert={ready && !isActive}
                >
                  <div className="faq-clip">
                    <div className="faq-body">{item.a}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
