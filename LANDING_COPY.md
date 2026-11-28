# LANDING_COPY.md — Minimal Barbearia (Fase 5 · Landing Page `/`)

> **Copy final, pronto para uso literal (verbatim) pelo builder.** Organizado por dobra, seguindo o mapa do `DESIGN.md` (Fold 0 → Fold 9/Footer).
> Fontes: `SPEC.md` §1, §2 e §5.A · `DESIGN.md` (Plano de Dobras + Guardrails) · `MEDIA_MANIFEST.md` · `FRONTEND-RULES.md` §2–§3 · `PLAYBOOK-FRONTEND-ELITE.md` §5.3.
> Skill: `oc-copywriting` (oferta + copy de entrega).
> Autor: Copywriter Fase 5 · 2026-11-28.

**Convenções deste documento**
- Texto entre aspas `"..."` = string exata para a interface. Não reescrever, não acrescentar ponto onde não há.
- `{{campo}}` = valor dinâmico vindo do PostgreSQL (nunca escrever o número à mão no código).
- `[A CONFIRMAR]` = informação que **não existe** na `SPEC.md`. Não exibir na página até o Thiago confirmar.
- Todos os CTAs apontam para rotas reais: `/agendar`, `/agendar?barber=thiago`, `/agendar?barber=gustavo`, `/agendar?service={{serviceId}}`, `/minha-conta` (parâmetros já tratados pelo `BookingFlow`).
- **Zero WhatsApp, zero pagamento online, zero número inventado.**

---

## 0. Estratégia da oferta (para orientar decisões, não para exibir)

**Desfecho que o cliente quer:** sair da cadeira com o corte e a barba no ponto, sem perder tempo esperando — e sem precisar ligar ou mandar mensagem para descobrir se tem horário.

**Valor que mais pesa:** tempo poupado (vê o horário livre real e reserva no celular) + risco reduzido (nota 5.0 real, preço na tela, paga só na barbearia).

**Ângulos de oferta**
1. **Precisão** — "Corte preciso. Visual sem excesso." O nome da casa é a promessa: menos enfeite, mais acabamento.
2. **Agenda na mão** — você vê o horário livre de verdade, escolhe o barbeiro e confirma em poucos toques. Sem fila, sem "vou ver e te falo".
3. **Constância que compensa** — pacotes de 4 visitas em 30 dias: o corte e barba sai de R$ 55,00 por R$ 37,50.

**Oferta dominante:** *Escolha o serviço, o barbeiro e o horário livre agora — e pague só quando sentar na cadeira.*

**Por que agora (honesto):** os horários são reais e somem conforme são reservados; quem escolhe antes escolhe o barbeiro e o horário. (Sem escassez fabricada: nunca exibir contadores de "vagas restantes".)

**Voz da marca**
A Minimal fala como trabalha: curto, limpo e preciso. Frases diretas, verbos de ação, nada de exagero ("o melhor do mundo", "experiência incrível"). Confiança vem do concreto — preço, horário, endereço, nota real. Trata o cliente por "você", tom de quem conhece a cidade ("perto do CB Supermercados"). Nunca usa gíria forçada, emoji, caixa-alta em frase inteira (exceto eyebrows mono), nem promessa que a casa não pode provar.

---

## Fold 0 — Header flutuante

| Elemento | Texto |
|---|---|
| Marca (aria-label do link para `/`) | "Minimal Barbearia — início" |
| Wordmark | "MINIMAL" |
| Link 1 → `#servicos` | "Serviços" |
| Link 2 → `#pacotes` | "Pacotes" |
| Link 3 → `#barbeiros` | "Barbeiros" |
| Link 4 → `#horarios` | "Horários" |
| Acesso discreto → `/minha-conta` | "Minha conta" |
| CTA pill → `/agendar` | "Agendar horário" |
| Botão do menu mobile (aria-label fechado / aberto) | "Abrir menu" / "Fechar menu" |
| Drawer mobile — rodapé do menu | "Seg–Sex 08h–20h · Sáb 08h–18h" |

---

## Fold 1 — Hero editorial

- **Eyebrow (mono, uppercase):** "PERDÕES · MG · RUA FERNÃO DIAS, 308A"
- **H1:** "Corte preciso. Visual sem excesso."
- **Subcopy:** "Escolha o serviço, o barbeiro e um horário livre de verdade — direto do celular, em poucos toques. Você só paga quando sentar na cadeira."
- **CTA primário** (`.cta-pill-arrow` → `/agendar`): "Agendar meu horário"
- **CTA secundário** (`.cta-glass` → `#servicos`): "Ver serviços e pacotes"
- **Barra de prova (hairline, mono):** "★ 5.0 no AppBarber · Seg–Sex 08h–20h · Sáb 08h–18h"
- **Microtexto sob os CTAs (opcional, `--text-muted`):** "Sem cadastro para ver os horários livres."
- **Alt da imagem do Hero** (`public/images/hero-barbearia.png`): "Bancada escura de barbearia com ferramenta metálica em destaque — imagem ilustrativa"
- **Legenda discreta da imagem (obrigatória, mono 11px, canto inferior da foto, longe do CTA):** "Imagem ilustrativa"

> Regra: a foto do Hero é gerada por IA (`MEDIA_MANIFEST.md`). Nunca legendar como "nosso espaço" até chegar foto real do salão.

---

## Fold 2 — Prova social & experiência (`#experiencia`)

- **Eyebrow:** "AVALIAÇÃO 5.0 NO APPBARBER"
- **H2:** "Quem senta na cadeira volta."
- **Subcopy:** "Nota média 5.0 em avaliações reais no AppBarber. Duas delas, palavra por palavra:"

**Depoimentos (literais — não corrigir caixa, pontuação nem grafia):**
1. Citação: "QUALIDADE E EXCELÊNCIA!" — Autor: "Leonardo H. de Jesus" — Fonte: "Avaliação no AppBarber"
2. Citação: "melhor da cidade, muito diferenciado!" — Autor: "Lucas Dos Santos Silva" — Fonte: "Avaliação no AppBarber"

**Faixa hairline de comodidades (4 colunas → 2×2 no mobile):**

| Rótulo (mono) | Título | Linha de apoio |
|---|---|---|
| "01" | "Totalmente climatizado" | "Estrutura toda climatizada, do salão à espera." |
| "02" | "Café cortesia" | "Um café por conta da casa enquanto você espera." |
| "03" | "Wi-Fi disponível" | "Conectado do momento em que chega até a hora de sair." |
| "04" | "Espera exclusiva" | "Um ambiente reservado para quem aguarda a vez." |

**Bloco de imagem do espaço (se usado nesta dobra ou no Fold 8)** (`public/images/espaco-minimal.png`):
- Alt: "Interior escuro de barbearia com duas poltronas pretas e espelhos com luz em latão — imagem ilustrativa"
- Legenda visível (obrigatória): "Imagem ilustrativa — fotos do nosso espaço chegam em breve."

> Proibido: "milhares de clientes", "X anos de mercado", prêmios, selos ou qualquer número além de **5.0**.

---

## Fold 3 — Serviços & promoções ativas (`#servicos`)

- **Eyebrow:** "SERVIÇOS · PREÇOS NA TELA"
- **H2:** "Serviços pensados no detalhe."
- **Subcopy:** "Preço e duração de cada serviço, sem surpresa no fim. Escolha um ou combine vários — o agendamento soma tudo para você."

**Tabs de categoria (pill):** "Todos" · "Cabelo" · "Barba" · "Combos" · "Acabamento" · "Estética"

**Linha de serviço (template — dados do banco):**
- Nome: `{{service.name}}`
- Meta (mono): `{{service.category | uppercase}} · {{durationMinutes}} MIN`
- Preço (mono, latão): `R$ {{price}}`
- CTA da linha (→ `/agendar?service={{serviceId}}`): "Agendar"
- aria-label do CTA da linha: "Agendar {{service.name}}"

**Descrições de apoio por serviço** (opcional, 1 linha, `--text-muted`; usar só se o campo `description` do banco estiver vazio — derivadas apenas do nome do serviço, sem prometer técnica):

| Serviço | Linha de apoio |
|---|---|
| Corte | "Corte completo, do jeito que você pedir." |
| Corte (1 pente geral) | "Máquina com um pente só, por igual." |
| Corte Infantil | "Corte para os pequenos." |
| Pezinho | "Acabamento do contorno entre um corte e outro." |
| Barba | "Barba aparada e contornada." |
| Barboterapia | "Barba com cuidado extra." |
| Pezinho e Barba | "Contorno do cabelo e barba na mesma visita." |
| Corte e Barba | "O combo completo de cabelo e barba." |
| Corte e Barboterapia | "Corte com a barba no cuidado extra." |
| Corte e Sobrancelha | "Corte com acabamento na sobrancelha." |
| Corte, Barba e Sobrancelha | "Cabelo, barba e sobrancelha de uma vez." |
| Corte, Barboterapia e Sobrancelha | "O combo mais completo da casa." |
| Camuflagem | "Camuflagem dos fios brancos." [A CONFIRMAR se é para cabelo, barba ou ambos] |
| Hidratação | "Hidratação dos fios." |
| Limpeza facial | "Limpeza de pele no rosto." |
| Depilação no Nariz | "Remoção dos pelos do nariz." |
| Depilação na Orelha | "Remoção dos pelos da orelha." |
| Depilação Nariz e Orelha | "Nariz e orelha na mesma visita." |

**Promoção ativa (quando `Promotion.showOnLanding` e vigente):**
- Badge (amber, mono): "PROMO"
- Preço antigo riscado: `R$ {{price}}` · Preço novo: `R$ {{promoPrice}}`
- Vigência (mono, `--text-muted`): "Válida até {{endsAt | dd/MM}}"
- Título/descrição: `{{promotion.title}}` / `{{promotion.description}}` (texto do Admin, exibido como está)
- Nota sob a lista quando há promoção: "Promoções aplicadas automaticamente ao agendar."

**Estados:**
- Loading: (skeleton, sem texto)
- Vazio: "Nenhum serviço nesta categoria no momento." + link "Ver todos os serviços"
- Erro: "Não conseguimos carregar os serviços agora." + botão "Tentar novamente"

**CTA de fechamento da dobra (→ `/agendar`):** "Montar meu agendamento"

---

## Fold 4 — Pacotes promocionais (`#pacotes`, ruptura clara)

- **Eyebrow:** "PACOTES · 4 VISITAS EM 30 DIAS"
- **H2:** "Mais constância, menos custo por visita."
- **Subcopy:** "Quem mantém o visual em dia paga menos por cada visita. Você compra o pacote na barbearia, o Thiago ativa na sua conta e o saldo aparece em Minha conta."

**Cards (ordem visual: 4 Cortes · 4x Cortes e Barba (destaque central) · 4 Barbas):**

**Card A — Pacote 4 Cortes**
- Nome: "Pacote 4 Cortes"
- Preço: "R$ 100,00"
- Linha de valor: "4 cortes — de R$ 35,00 por R$ 25,00 cada."
- Meta (mono): "30 DIAS · ATIVAÇÃO PRESENCIAL"
- CTA (→ `/agendar`): "Garantir meu pacote"

**Card B — 4x Cortes e Barba (destaque obsidian)**
- Selo (mono): "O MAIS COMPLETO"
- Nome: "4x Cortes e Barba"
- Preço: "R$ 150,00"
- Linha de valor: "4 cortes com barba pelo valor de 3 — de R$ 55,00 por R$ 37,50 cada."
- Meta (mono): "30 DIAS · ATIVAÇÃO PRESENCIAL"
- CTA (→ `/agendar`): "Quero garantir meu pacote"

**Card C — Pacote 4 Barbas**
- Nome: "Pacote 4 Barbas"
- Preço: "R$ 70,00"
- Linha de valor: "4 barbas pelo valor de 3 — de R$ 25,00 por R$ 17,50 cada."
- Meta (mono): "30 DIAS · ATIVAÇÃO PRESENCIAL"
- CTA (→ `/agendar`): "Garantir meu pacote"

> Os nomes, preços e o texto de valor devem vir do banco (`Package`) quando disponíveis; as strings acima são o texto aprovado para os 3 pacotes do seed. Se o Admin editar um pacote, exibir o dado do banco — nunca o texto fixo desatualizado.
> O selo "O MAIS COMPLETO" é factual (é o único que reúne corte + barba). **Não** usar "mais vendido" / "favorito dos clientes" (sem dado).

**Como funciona (3 passos, lista numerada sob os cards):**
1. "Crie sua conta e agende normalmente."
2. "Na barbearia, compre o pacote e peça a ativação ao Thiago."
3. "Nos próximos agendamentos, use seus créditos — saldo e validade ficam em Minha conta."

**Aviso (mono 11px, `--muted-on-light`):** "Validade de 30 dias a partir da ativação. Pagamento só na barbearia: dinheiro, Pix, débito ou crédito."

**Link secundário (→ `/minha-conta`):** "Ver meu saldo em Minha conta"

---

## Fold 5 — Profissionais (`#barbeiros`)

- **Eyebrow:** "A EQUIPE"
- **H2:** "Quem assume a cadeira."
- **Subcopy:** "Escolha com quem quer cortar ou deixe o sistema encontrar o primeiro horário livre."

**Card Thiago** (`public/images/thiago-editorial.png`)
- Nome: "Thiago"
- Cargo (mono): "DONO · BARBEIRO"
- Linha de descrição: "Responde pela casa e atende na própria cadeira."
- CTA (→ `/agendar?barber=thiago`): "Agendar com Thiago"
- Alt: "Retrato de Thiago, dono e barbeiro da Minimal Barbearia"

**Card Gustavo** (`public/images/gustavo-editorial.png`)
- Nome: "Gustavo"
- Cargo (mono): "BARBEIRO"
- Linha de descrição: "Barbeiro da Minimal, com agenda própria aberta para reserva online."
- CTA (→ `/agendar?barber=gustavo`): "Agendar com Gustavo"
- Alt: "Retrato de Gustavo, barbeiro da Minimal Barbearia"

**Linha após os cards (→ `/agendar`):** "Tanto faz quem corta? Escolha "Qualquer disponível" e pegue o primeiro horário livre." — link: "Ver primeiro horário livre"

**Barbeiros futuros cadastrados pelo Admin (template dinâmico):**
- Nome: `{{displayName}}` · Cargo (mono): "BARBEIRO" · CTA: "Agendar com {{displayName}}" (→ `/agendar?barber={{slug}}`)
- Sem foto: exibir iniciais; alt vazio decorativo.
- Descrição: usar `{{bio}}` do banco se preenchida; se vazia, **não** exibir linha de descrição.

> Proibido: "Fundador", "Especialista em degradê", "X anos de experiência", "Master barber" ou qualquer bio não confirmada.

---

## Fold 6 — Antes & Depois (`#antes-depois`)

- **Eyebrow:** "COMPARATIVO"
- **H2:** "Compare detalhes de acabamento."
- **Subcopy:** "Arraste a barra para comparar contorno e acabamento. As imagens abaixo são demonstrações — as fotos de atendimentos reais da casa entram aqui assim que forem publicadas."

**Seletor de pares (tabs):** "Demonstração 1" · "Demonstração 2"

**Par 1** (`antes-depois-1-antes.png` / `antes-depois-1-depois.png`)
- **Rótulo obrigatório, visível sobre o slider (não esconder em tooltip):** "Demonstração ilustrativa gerada por IA"
- Marcadores do slider: "Antes" / "Depois"
- Alt antes: "Homem fictício com cabelo e barba crescidos — ilustração gerada por IA"
- Alt depois: "O mesmo homem fictício com degradê e barba contornada — ilustração gerada por IA"

**Par 2** (`antes-depois-2-antes.png` / `antes-depois-2-depois.png`)
- **Rótulo obrigatório, visível sobre o slider:** "Prévia provisória — tratamento de imagem"
- Marcadores do slider: "Original" / "Tratada"
- Alt original: "Homem fictício em retrato 3/4 — imagem gerada por IA"
- Alt tratada: "A mesma imagem com ajuste de cor e contraste — prévia provisória"
- Nota sob o par 2 (mono 11px): "Este par mostra apenas ajuste de imagem, não um corte."

**Controle acessível:**
- `aria-label` do range: "Comparar antes e depois"
- `aria-valuetext`: "{{valor}}% da imagem antes visível"
- Dica (mobile, mono 11px): "Arraste para comparar"

**CTA da dobra (→ `/agendar`):** "Agendar meu horário"

> **Proibido nesta dobra:** "resultado real", "sem filtro", "cliente da casa", "trabalho do Thiago/Gustavo", "transformação garantida", qualquer atribuição a cliente ou barbeiro. Os dois rótulos acima são obrigatórios até a troca por fotos reais.

---

## Fold 7 — Localização, horários & pagamento (`#horarios`, ruptura clara)

- **Eyebrow:** "ONDE FICA"
- **H2:** "No centro de Perdões, no seu horário."
- **Subcopy:** "Rua Fernão Dias, 308A, perto do CB Supermercados. Ambiente climatizado e café cortesia esperando você."

**Bloco endereço**
- Título (mono): "ENDEREÇO"
- Linha 1: "Rua Fernão Dias, 308A — Centro"
- Linha 2: "Perdões/MG · CEP 37260-000"
- Referência: "Perto do CB Supermercados"
- CTA (→ `https://www.google.com/maps/search/?api=1&query=-21.09706497,-45.09000778`, `target="_blank" rel="noopener"`): "Abrir no Google Maps ↗"
- aria-label do CTA: "Abrir a localização da Minimal Barbearia no Google Maps (abre em nova aba)"

**Tabela de horários (branca, hairline)**
- Título (mono): "HORÁRIOS"

| Dia | Horário |
|---|---|
| "Segunda a sexta" | "08:00 às 20:00" |
| "Sábado" | "08:00 às 18:00" |
| "Domingo" | "Fechado" |

- Nota sob a tabela: "Aos domingos, horários extras podem ser abertos pelos barbeiros — quando houver, eles aparecem no agendamento."
- (Opcional, dinâmico) Destaque do dia atual: "Hoje" (badge mono ao lado da linha do dia, calculado em `America/Sao_Paulo`)

**Bloco contato**
- Título (mono): "TELEFONE"
- Texto: "(35) 99881-0820" (link `tel:+5535998810820`)
- Título (mono): "INSTAGRAM"
- Texto: "@minimalbarbearia" (link `https://www.instagram.com/minimalbarbearia/`, nova aba)

**Bloco pagamento**
- Título (mono): "PAGAMENTO NA BARBEARIA"
- Linha: "Dinheiro · Pix · Débito (Visa, Master) · Crédito (Visa, Master, Elo e outros)"
- Nota: "Nada é cobrado online. Você paga ao final do atendimento."

**CTA secundário da dobra (→ `/agendar`):** "Ver horários livres"

---

## Fold 7B — Perguntas frequentes (`#duvidas`)

> Posição recomendada: entre o Fold 7 (Localização) e o Fold 8 (CTA final), no mesmo fundo do Fold 8 (`#121212`) para não quebrar a regra de no máximo 2 dobras seguidas no mesmo tom. Accordion `a12` do cofre; todo o conteúdo visível sem JS.

- **Eyebrow:** "DÚVIDAS"
- **H2:** "Antes de reservar."

1. **"Preciso criar conta para ver os horários?"**
   "Não. Você escolhe o serviço, o barbeiro e o horário sem login. A conta só é pedida no último passo, para confirmar — com Google ou com e-mail e senha — e o que você escolheu fica guardado."

2. **"Posso escolher qualquer barbeiro?"**
   "Sim. Escolha Thiago, Gustavo ou "Qualquer disponível", que mostra todos os horários livres e reserva com quem estiver vago."

3. **"Como cancelo ou remarco?"**
   "Em Minha conta, abra o agendamento e toque em Remarcar ou Cancelar. O horário antigo é liberado na hora, sem precisar ligar."

4. **"Pago alguma coisa pelo site?"**
   "Não. O pagamento é feito na barbearia, ao final do atendimento: dinheiro, Pix, débito (Visa, Master) ou crédito (Visa, Master, Elo e outros)."

5. **"Como compro e ativo um pacote?"**
   "Na barbearia. Você paga o pacote presencialmente e o Thiago ativa na sua conta. A partir daí, os créditos aparecem em Minha conta e podem ser usados ao confirmar os próximos agendamentos."

6. **"Quanto tempo o pacote vale?"**
   "30 dias a partir da ativação. Em Minha conta você vê quantos créditos restam e até quando valem. Se cancelar um horário que usou crédito, ele volta para o seu saldo dentro da validade do pacote."

7. **"Abre aos sábados e domingos?"**
   "Sábado, das 08:00 às 18:00. Domingo a barbearia fica fechada, mas os barbeiros podem abrir horários extras — quando isso acontece, eles aparecem direto no agendamento."

8. **"Onde fica e como chego?"**
   "Rua Fernão Dias, 308A, no Centro de Perdões, perto do CB Supermercados. O botão Abrir no Google Maps leva você até a porta."
   > **Estacionamento:** `[A CONFIRMAR]` — a `SPEC.md` não informa vaga própria nem estacionamento. Não afirmar "estacionamento fácil/gratuito". Se o Thiago confirmar, acrescentar a frase literal que ele aprovar ao final desta resposta.

9. **"O que tem na barbearia enquanto espero?"**
   "Ambiente climatizado, café cortesia, Wi-Fi e um espaço exclusivo de espera."

10. **"Posso marcar mais de um serviço de uma vez?"**
    "Pode. Selecione quantos quiser — o agendamento soma a duração e o valor e só mostra horários em que tudo cabe sem pressa."

---

## Fold 8 — CTA final

- **Eyebrow:** "AGENDA ABERTA"
- **H2:** "Escolha o serviço e garanta sua cadeira em segundos."
- **Subcopy:** "Os horários livres que você vê são os horários reais da agenda do Thiago e do Gustavo. Escolhe, confirma e pronto."
- **CTA primário** (`.cta-pill-arrow` → `/agendar`): "Reservar meu horário agora"
- **Micro-garantias (3 itens mono com check SVG):**
  - "Sem cadastro para ver horários"
  - "Pagamento só na barbearia"
  - "Remarque ou cancele em Minha conta"
- **Link secundário (→ `/minha-conta`):** "Já tenho horário marcado"

---

## Fold 9 — Footer contrastado

**Coluna 1 — Marca**
- Wordmark: "MINIMAL BARBEARIA"
- Linha: "Corte preciso. Visual sem excesso."

**Coluna 2 — Navegação** (título mono "NAVEGAR")
- "Agendar horário" → `/agendar`
- "Minha conta" → `/minha-conta`
- "Área da equipe" → `/painel`
- "Serviços" → `#servicos` · "Pacotes" → `#pacotes`

**Coluna 3 — Visite** (título mono "VISITE")
- "Rua Fernão Dias, 308A — Centro"
- "Perdões/MG · CEP 37260-000"
- "Perto do CB Supermercados"
- "(35) 99881-0820" (`tel:+5535998810820`)
- "@minimalbarbearia" (Instagram)

**Coluna 4 — Horários & pagamento** (título mono "FUNCIONAMENTO")
- "Seg–Sex · 08:00 às 20:00"
- "Sáb · 08:00 às 18:00"
- "Dom · Fechado"
- "Pagamento na barbearia: dinheiro, Pix, débito e crédito."

**Linha final (mono 11px)**
- "© {{anoAtual}} Minimal Barbearia · Perdões/MG"
- "Imagens de ambiente e comparativos são ilustrativos até a publicação de fotos reais do espaço."

---

## Barra fixa inferior (mobile — aparece só depois que o Hero sai da tela)

- Texto curto (opcional, mono 11px, à esquerda): "Seg–Sex 08h–20h · Sáb 08h–18h"
- Botão (→ `/agendar`): "Agendar meu horário"
- aria-label da barra: "Atalho para agendamento"

---

## Metadados & SEO da página `/`

- **`<title>`:** "Minimal Barbearia — Corte e barba em Perdões/MG | Agende online"
- **`meta description`:** "Barbearia no Centro de Perdões/MG, perto do CB Supermercados. Nota 5.0 no AppBarber. Veja horários livres, escolha Thiago ou Gustavo e agende online. Pagamento na barbearia."
- **Open Graph title:** "Minimal Barbearia · Perdões/MG"
- **Open Graph description:** "Corte preciso. Visual sem excesso. Agende seu horário online em poucos toques."
- **Alt da logo:** "Logo da Minimal Barbearia"

---

## Checklist de conformidade (copywriter)

| Regra | Status |
|---|---|
| Nome, endereço, CEP, referência CB Supermercados, telefone `(35) 99881-0820` idênticos à `SPEC.md` §1 | ✅ |
| Horários Seg–Sex 08:00–20:00 · Sáb 08:00–18:00 · Dom fechado (exceto extras) | ✅ |
| 4 comodidades reais, nenhuma a mais | ✅ |
| Pagamento presencial com bandeiras exatas; zero gateway; zero WhatsApp | ✅ |
| Prova social: só nota 5.0 + 2 depoimentos literais | ✅ |
| Thiago "Dono · Barbeiro" e Gustavo "Barbeiro"; sem títulos/bios inventados | ✅ |
| Antes & Depois com rótulos obrigatórios exatos; sem "resultado real"/"sem filtro" | ✅ |
| Imagens de Hero/espaço marcadas como ilustrativas | ✅ |
| Preços e cálculos unitários dos 3 pacotes conforme `SPEC.md` §1.3 | ✅ |
| CTAs em 1ª pessoa/ação concreta apontando para rotas reais | ✅ |
| Sem lorem ipsum, "Clique aqui", "Saiba mais", "Enviar", números inventados | ✅ |
| FAQ com 7+ objeções reais (10 entregues) | ✅ |
| Pendências marcadas `[A CONFIRMAR]`: estacionamento; escopo da "Camuflagem" | ⚠️ não exibir até confirmação |
