/* Fold 7B Reference Note:
 * Inspiration: Hodiie Fold 8 sticky 4/8 FAQ ledger + Blueprint F (1px hairlines, rotating + icon).
 * Move: Obsidian #0A0A0A rupture back from Light Stone Fold 7; sticky left column + 10 real objection
 *       native <details> accordions (works 100% with JS disabled and keyboard-only navigation).
 */

import { IconArrowRight, IconPlus } from "./Icons";
import s from "./landing.module.css";

const FAQ_ITEMS = [
  {
    q: "Preciso criar conta para ver os horários?",
    a: "Não. Você escolhe o serviço, o barbeiro e o horário sem login. A conta só é pedida no último passo, para confirmar — com Google ou com e-mail e senha — e o que você escolheu fica guardado.",
  },
  {
    q: "Posso escolher qualquer barbeiro?",
    a: 'Sim. Escolha Thiago, Gustavo ou "Qualquer disponível", que mostra todos os horários livres e reserva com quem estiver vago.',
  },
  {
    q: "Como cancelo ou remarco?",
    a: "Em Minha conta, abra o agendamento e toque em Remarcar ou Cancelar. O horário antigo é liberado na hora, sem precisar ligar.",
  },
  {
    q: "Pago alguma coisa pelo site?",
    a: "Não. O pagamento é feito na barbearia, ao final do atendimento: dinheiro, Pix, débito (Visa, Master) ou crédito (Visa, Master, Elo e outros).",
  },
  {
    q: "Como funciona a promoção de segunda a quarta?",
    a: "De segunda a quarta, os 5 serviços principais (Corte, Corte e Barba, Corte, Barba e Sobrancelha, Corte e Sobrancelha e Barba) recebem R$ 5,00 de desconto automático conforme a data do agendamento. De quinta a sábado vale o valor padrão cheio, e os demais 13 serviços seguem com preço normal.",
  },
  {
    q: "Como compro e ativo um pacote?",
    a: "Na barbearia. Você paga o pacote presencialmente e o Thiago ativa na sua conta. A partir daí, os créditos aparecem em Minha conta e podem ser usados ao confirmar os próximos agendamentos.",
  },
  {
    q: "Quanto tempo o pacote vale?",
    a: "30 dias a partir da ativação. Em Minha conta você vê quantos créditos restam e até quando valem. Se cancelar um horário que usou crédito, ele volta para o seu saldo dentro da validade do pacote.",
  },
  {
    q: "Abre aos sábados e domingos?",
    a: "Sábado, das 08:00 às 18:00. Domingo a barbearia fica fechada, mas os barbeiros podem abrir horários extras — quando isso acontece, eles aparecem direto no agendamento.",
  },
  {
    q: "Onde fica e como chego?",
    a: "Rua Fernão Dias, 308A, no Centro de Perdões, perto do CB Supermercados. O botão Abrir no Google Maps leva você até a porta.",
  },
  {
    q: "O que tem na barbearia enquanto espero?",
    a: "Ambiente climatizado, café cortesia, Wi-Fi e um espaço exclusivo de espera.",
  },
  {
    q: "Posso marcar mais de um serviço de uma vez?",
    a: "Pode. Selecione quantos quiser — o agendamento soma a duração e o valor (já aplicando o desconto automático de segunda a quarta quando você escolhe esses dias) e só mostra horários em que tudo cabe sem pressa.",
  },
] as const;

export function FaqSection() {
  return (
    <section
      id="duvidas"
      className={`${s.section} ${s.sectionObsidian}`}
      aria-labelledby="duvidas-heading"
    >
      <div className={s.container}>
        <div className={s.faqGrid}>
          <div className={`${s.faqSticky} ${s.reveal}`} data-reveal="">
            <div>
              <p className={s.eyebrow}>DÚVIDAS</p>
              <h2 id="duvidas-heading" className={s.displayLg}>
                Antes de reservar.
              </h2>
            </div>

            <a href="/agendar" className={`${s.cta} ${s.ctaGlass}`}>
              <span>Ver horários livres</span>
              <IconArrowRight width={16} height={16} />
            </a>
          </div>

          <div className={s.faqList}>
            {FAQ_ITEMS.map((item, idx) => (
              <details key={item.q} className={s.faqItem} open={idx === 0}>
                <summary className={s.faqSummary}>
                  <span>{item.q}</span>
                  <span className={s.faqPlus} aria-hidden="true">
                    <IconPlus width={14} height={14} />
                  </span>
                </summary>
                <p className={s.faqAnswer}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
