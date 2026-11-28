---
version: "minimal-barbearia-v1"
name: "Minimal Barbearia Design System"
description: "Identidade digital dark minimal arquitetônica da Minimal Barbearia (Perdões/MG) para converter visitantes em agendamentos diretos em /agendar com atrito zero."
colors:
  primary: "#C8A97E"
  secondary: "#F4F3EF"
  accent: "#DEC39B"
  background: "#0A0A0A"
  surface: "#121212"
  text-primary: "#FFFFFF"
  text-secondary: "#A1A1AA"
  border: "rgba(255, 255, 255, 0.12)"
typography:
  display-lg:
    fontFamily: "Syne"
    fontSize: "clamp(2.5rem, 6vw, 4.75rem)"
    fontWeight: 700
    lineHeight: "0.98"
    letterSpacing: "-0.03em"
  body-md:
    fontFamily: "Inter"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "1.55"
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: "1.4"
spacing:
  base: "8px"
  gap: "16px"
  card-padding: "24px"
  section-padding: "112px desktop / 64px mobile"
rounded:
  card: "12px"
  control: "10px"
  pill: "9999px"
components:
  card:
    background: "Use --surface (#121212) ou --surface-elevated (#18181B) com hairline 1px (--border ou --border-accent) e sombra tingida em latão apenas em destaque."
    radius: "12px (--radius-card)"
  button:
    background: "Primário sólido em latão escovado (--cta-bg #C8A97E) com tinta #0A0A0A ou obsidian shimmer (#18181B); secundário glass/outline sobre escuro."
    radius: "9999px (--radius-pill) para CTAs e filtros; 10px (--radius-ctl) para chips de horário e inputs."
---

# Minimal Barbearia Design System

Source: `frontend-mastery/01-asimov-ds/systems/barbershop-landing-51-design-system.md` (Blade & Co.) + `frontend-mastery/01-asimov-ds/systems/noir-luxury-fragrance-design-system.md` (NOIR) + `frontend-mastery/02-aura-build/extracted/design-systems/immersive-worlds.DESIGN.md` + `frontend-mastery/04-templates-showcases-refs/ref-hodiie-odontologia.md` (Polo A) + `frontend-mastery/03-motion-cta-prompts-code/cta-recipes.css` + ativos reais da marca (`assets-originais/logo.jpg`, `post-01-onde-fica.jpg` até `post-06-redes.jpg`, `thiago.jpg`, `gustavo.png`).
Author: Frontend Design System Lead (Antigravity). Data: `2026-11-27`.
Tags: barbearia, dark-minimal, arquitetônico, alta-conversão, mobile-first, perdões-mg.

---

## Overview

- **Negócio / produto:** **Minimal Barbearia** — barbearia contemporânea em Perdões/MG (`Rua Fernão Dias, 308A — Centro`, perto do CB Supermercados, CEP `37260-000`), operação real conduzida por **Thiago** (`ADMIN` + barbeiro) e **Gustavo** (`BARBER`), 18 serviços reais (`R$ 15,00` a `R$ 60,00`, durações `15` a `75 min`), 3 pacotes promocionais (`R$ 70,00` a `R$ 150,00`, validade 30 dias), estrutura climatizada, café cortesia, Wi-Fi, ambiente exclusivo de espera e nota média **5.0** no AppBarber.
- **Público:** Homens de Perdões e região que buscam corte/barba de precisão em ambiente limpo, pontual e confortável, e querem agendar pelo celular em menos de 30 segundos sem precisar ligar ou mandar mensagem esperando resposta.
- **Ação única da página:** **Agendar horário online** em `/agendar` (com passagem direta por barbeiro `/agendar?barber=thiago` ou `/agendar?barber=gustavo` e seleção direta de serviço/pacote). Pagamento 100% presencial (Dinheiro, Pix, Débito, Crédito); sem gateway online e sem botão de WhatsApp no painel do barbeiro.
- **Polo de referência BR:** **Polo A — Hodiie Odontologia** (`ref-hodiie-odontologia.md`) — escolhido pela conversão direta sem rodeios, arquitetura de alto contraste, vidro fosco sobre fotografia, hairlines de `1px`, header flutuante enxuto e ausência total de floreios genéricos.
- **DS Asimov principal:** `barbershop-landing-51-design-system` (**Blade & Co.**) + referência secundária `noir-luxury-fragrance-design-system` (**NOIR**) · **DESIGN.md Aura de referência:** `immersive-worlds` (`#000000` / `#18181B` / `#FFFFFF` / `#A1A1AA` / `JetBrains Mono` / ruptura `#F8F7F4`).
- **Decisão Keep / Change / Do-Not-Copy (contrato de adaptação):**
  - **Keep:** Fundo obsidian `#0A0A0A` e pitch `#050505` (Blade & Co. + posts reais da Minimal); acento latão escovado `#C8A97E` / `#A8885E` (Blade & Co. + lâmina dourada da máquina JRL nos posts 03/05/06); superfície grafite `#18181B` + secundário `#A1A1AA` (`immersive-worlds`); header glass flutuante, hairlines `1px`, curvas `cubic-bezier(0.16, 1, 0.3, 1)` e rupturas tonais controladas (Hodiie + `post-05-horarios.jpg`).
  - **Change:** Substituir `Bebas Neue + Playfair Display` (Blade & Co.) e `Cinzel + Jost` (NOIR) por **`Syne` + `Inter` + `JetBrains Mono`** para espelhar a tipografia geométrica larga de alto contraste observada nos 6 posts oficiais da Minimal (`MINIMAL`, `LOCALIZAÇÃO`, `AGENDE JÁ SEU HORÁRIO!`) com legibilidade máxima em telas mobile 4G. Remover qualquer WebGL/Three.js pesado (presente em NOIR/Blade & Co.) em favor de fotografia editorial, hairlines de precisão e micro-interações CSS/WAAPI a 60fps.
  - **Do-Not-Copy:** Nenhum nome, preço em dólar, métrica inventada, formulário fake, ícone de WhatsApp no `/painel`, gateway de pagamento ou badge decorativa de terceiros.

---

## Composition

Use the attached HTML reference as the source of truth: `./design-preview.html` (e tokens compilados em `./src/styles/tokens.css`).

- **First viewport (Hero — Fold 1):** Composição assimétrica `58% / 42%` em desktop sobre fundo pitch `#050505` com fotografia editorial *low-key* da barbearia à direita (com scrim lateral `linear-gradient(90deg, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.68) 48%, rgba(5,5,5,0.24) 100%)`), marca d'água sutil do monograma cursivo `m` (`opacity: 0.035`) ao fundo e tipografia de alto impacto à esquerda. Eyebrow mono `PERDÕES · MG · RUA FERNÃO DIAS, 308A`, H1 em `Syne` 700 (`clamp(2.5rem, 6vw, 4.75rem)`), 1 frase direta de valor, dual CTA (`.cta-pill-arrow` latão `"Agendar meu horário"` + `.cta-glass` `"Ver serviços e pacotes"`) e barra hairline de prova real (`★ 5.0 no AppBarber · Seg–Sex 08h–20h · Sáb 08h–18h`).
- **Ritmo tonal das dobras (regra: no máximo 2 dobras seguidas no mesmo fundo; footer contrasta):**
  1. **Fold 0 (Header):** Cápsula glass `rgba(10,10,10,0.78)` + `blur(18px)`
  2. **Fold 1 (Hero):** Pitch `#050505` + fotografia editorial *low-key*
  3. **Fold 2 (Prova Social & Diferenciais):** Grafite `#121212` com faixa hairline `1px` (avaliações 5.0 reais + 4 comodidades reais)
  4. **Fold 3 (Catálogo de Serviços & Promoções Ativas):** Obsidian `#0A0A0A` com tabs pill de categoria + lista hairline `1px`
  5. **Fold 4 (Pacotes Promocionais — Ruptura Tonal Clara):** Pedra mineral `#F4F3EF` (`[data-surface="light"]`) com cards brancos `#FFFFFF`, bordas `rgba(10,10,10,0.14)` e card destaque obsidian `#0A0A0A` para **4x Cortes e Barba**
  6. **Fold 5 (Profissionais — Thiago & Gustavo):** Grafite `#121212` com retratos `3:4` em moldura hairline
  7. **Fold 6 (Galeria Antes & Depois):** Obsidian `#0A0A0A` com slider comparativo tátil interativo e rótulos obrigatórios de transparência de origem até chegarem fotos reais
  8. **Fold 7 (Localização & Horários — Ruptura Tonal Clara inspirada no `post-05-horarios.jpg`):** Pedra mineral `#F4F3EF` (`[data-surface="light"]`) com tabela de horários `#FFFFFF` + borda `1px` preta + mapa/botão Google Maps (`-21.09706497, -45.09000778`)
  9. **Fold 8 (CTA Final — Conversão Direta):** Grafite `#121212` com painel glass escuro + brilho radial sutil em latão (`rgba(200,169,126,0.10)`) e CTA `.cta-pill-arrow`
  10. **Fold 9 (Footer Contrastado):** Pitch puro `#050505` com hairline superior em latão `rgba(200,169,126,0.22)`
- **Headings-âncora reais (pt-BR):**
  - H1: `Corte preciso. Visual sem excesso.`
  - H2 Serviços: `Serviços pensados no detalhe.`
  - H2 Pacotes: `Mais constância, menos custo por visita.`
  - H2 Profissionais: `Quem assume a cadeira.`
  - H2 Antes & Depois: `Compare detalhes de acabamento.` *(cópia honesta sem promessa de resultado real; enquanto houver mídia ilustrativa/provisória, exibir obrigatoriamente `"Demonstração ilustrativa gerada por IA"` no par 1 e `"Prévia provisória — tratamento de imagem"` no par 2 até chegarem fotos reais)*
  - H2 Localização & Horários: `No centro de Perdões, no seu horário.`
  - H2 CTA Final: `Escolha o serviço e garanta sua cadeira em segundos.`

---

## Colors

Anchor the palette in primary `#C8A97E`, background `#0A0A0A`, surface `#121212`, text-primary `#FFFFFF`, text-secondary `#A1A1AA`, and light tonal rupture `#F4F3EF`. Keep background, surface, text, and border roles strictly separated; **use `#C8A97E` surgically (≤ 8% da área visível)** como o fio metálico da lâmina JRL sobre o monocromático preto/branco da Minimal.

- **Fundos escuros em 4 degraus de profundidade:** Pitch `#050505` (`--brand-void`, Hero & Footer) → Obsidian `#0A0A0A` (`--brand-bg`, canvas padrão) → Grafite `#121212` (`--brand-surface`, seções alternadas e cards base) → Zinc escuro `#18181B` (`--brand-surface-2`, cards elevados, modais, time-slots).
- **Ruptura tonal clara:** Pedra mineral `#F4F3EF` (`--brand-light-bg`) + cartões `#FFFFFF` (`--brand-light-surface`) + tinta `#0A0A0A` (`--brand-ink-on-light`) — derivado diretamente do quadro branco de horários de `assets-originais/referencias-posts/post-05-horarios.jpg` combinado com Hodiie (`#F3F3F1`) e `immersive-worlds` (`#F8F7F4`).
- **Glass (somente Landing Page `/`):** `rgba(10, 10, 10, 0.78)` no Header e `rgba(10, 10, 10, 0.62)` sobre fotos + `backdrop-filter: blur(18px) saturate(120%)` + borda `1px solid rgba(255, 255, 255, 0.14)`. Desligado em `[data-mode="conversion"]`.
- **Sombras:** Tingidas em latão (`0 14px 36px -14px rgba(200, 169, 126, 0.30)`) nos CTAs/cards de destaque e profundidade pura (`0 20px 50px -24px rgba(0, 0, 0, 0.85)`) nos painéis escuros. Nunca cinza frio genérico.
- **Status semânticos (`/agendar`, `/minha-conta`, `/painel` — zero indigo/violeta):**
  - Confirmado / Ativo / Disponível: `#34D399` sobre `rgba(52, 211, 153, 0.12)`
  - Em Atendimento / Promoção / Atenção: `#E5A93C` sobre `rgba(229, 169, 60, 0.14)`
  - Cancelado / Bloqueado / Sem vaga (`SLOT_UNAVAILABLE`): `#F87171` sobre `rgba(248, 113, 113, 0.12)`
  - Concluído / Histórico / Neutro: `#94A3B8` sobre `rgba(148, 163, 184, 0.12)`
- **Contraste verificado (WCAG 2.1, cálculo exato de luminância relativa):**
  - `#FFFFFF` sobre `#050505`: **20.38:1** (AAA) · sobre `#0A0A0A`: **19.80:1** (AAA) · sobre `#121212`: **18.74:1** (AAA) · sobre `#18181B`: **17.76:1** (AAA)
  - `#E8E6E1` sobre `#0A0A0A`: **16.02:1** (AAA)
  - `#A1A1AA` sobre `#0A0A0A`: **7.73:1** (AAA) · sobre `#18181B`: **6.94:1** (AA+)
  - `#C8A97E` sobre `#050505`: **9.16:1** (AAA) · sobre `#121212`: **8.43:1** (AAA)
  - `#0A0A0A` sobre botão primário `#C8A97E`: **8.90:1** (AAA) · sobre hover `#A8885E`: **5.99:1** (AA+)
  - `#0A0A0A` sobre ruptura clara `#F4F3EF`: **17.85:1** (AAA) · `#52525B` sobre `#F4F3EF`: **6.98:1** (AA+)

---

## Typography

- **Display (`--font-display`):** **`Syne`** (pesos `600`, `700`, `800`) — geometria larga e arquitetônica que traduz com fidelidade a família estendida observada em `post-01-onde-fica.jpg` até `post-06-redes.jpg`, com suporte integral a acentos pt-BR (`Ç`, `Ã`, `Á`, `Ó`, `É`).
  - Hero H1: `clamp(2.5rem, 6vw, 4.75rem)` (`40px` mobile → `76px` desktop), `font-weight: 700`, `line-height: 0.98`, `letter-spacing: -0.03em`.
  - Section H2: `clamp(2rem, 4.4vw, 3.5rem)` (`32px` → `56px`), `font-weight: 700`, `line-height: 1.04`, `letter-spacing: -0.025em`.
  - Sub-headings / Nomes de pacotes e barbeiros: `clamp(1.25rem, 2.2vw, 1.75rem)`, `font-weight: 700`, `line-height: 1.15`, `letter-spacing: -0.02em`.
  - Efeito assinatura opcional em fundo (Hero / Seções): texto outline hollow `-webkit-text-stroke: 1px rgba(255, 255, 255, 0.14); color: transparent` (observado nos posts reais da Minimal e em Blade & Co.).
- **Body & UI (`--font-body`):** **`Inter`** (pesos `400`, `500`, `600`) — corpo `16px / 1.55`, lead `clamp(1rem, 1.25vw, 1.125rem) / 1.5`, botões e controles `14px / 1.0` peso `600`.
- **Label / Metadados / Horários / Preços (`--font-mono`):** **`JetBrains Mono`** (pesos `500`, `600`) — eyebrows `11px` uppercase com `letter-spacing: 0.18em` (nunca superdimensionado); durações (`30 MIN`, `75 MIN`), horários (`08:00 — 20:00`) e preços (`R$ 55,00`) com `font-variant-numeric: tabular-nums` para alinhamento cirúrgico em listas e no `/painel`.
- **Orçamento de fontes:** Exatamente **2 famílias (`Syne`, `Inter`) + 1 mono (`JetBrains Mono`)**. Em Next.js, carregar via `next/font/google` com `display: "swap"`, `subset: ["latin"]` (zero bloqueio de renderização). Em `design-preview.html`, renderização 100% autocontida (zero requests externos) com stack fallback geométrica/mono local.

---

## Layout

- **Container:** `max-width: 1320px` (`--max`) na Landing Page e `max-width: 720px` (`--max-narrow`) no fluxo focado de `/agendar` e `/minha-conta` (até `1160px` no `/painel` desktop); gutter fluido `clamp(16px, 2.6vw, 48px)` (`--lado`).
- **Grid:** 12 colunas em desktop (`gap: 16px` a `24px`); proporções preferidas `7/5` (Hero e Localização), `4/8` (Cabeçalhos de seção + listas hairline), `1px` hairline grid (Serviços e Comodidades) em vez de grids repetitivos de cards flutuantes idênticos.
- **Ritmo vertical:** `padding-block: clamp(64px, 8vw, 128px)` nas dobras da Landing Page; `clamp(40px, 5vw, 72px)` nas rotas operacionais.
- **Breakpoints:** `640px` (`sm`) / `768px` (`md`) / `1024px` (`lg`) / `1280px` (`xl`). **Viewport mobile de referência: `390×844`** com garantia matemática de `scrollWidth <= 390` (zero overflow horizontal).
- **Header (`Fold 0`):** Cápsula flutuante fixa `top: 12px`, `height: 64px` desktop (`56px` mobile), `border-radius: 9999px`, `background: var(--glass-bg-nav)`, `backdrop-filter: var(--glass-blur)`, `border: 1px solid var(--glass-border)`. Máximo 4 links (`Serviços`, `Pacotes`, `Barbeiros`, `Horários`) + acesso discreto `Minha Conta` + 1 CTA pill `Agendar`. No mobile `390px`: marca circular `m` + wordmark compacto à esquerda e botão `Agendar` + menu enxuto à direita (sem nunca encobrir o Hero).
- **Proteção do Hero Mobile (`390×844`):**
  - Título e promessa ficam **acima** ou em área limpa sobre fundo `#050505`; zero texto ou badge sobre rosto/olhos de qualquer retrato.
  - CTA primário `width: 100%`, altura mínima `48px`, visível acima da dobra sem precisar rolar.
  - Barra fixa inferior mobile (`Agendar agora`) só aparece via `IntersectionObserver` **após** o Hero sair da viewport (nunca duplicando nem tampando o CTA do Hero).

---

## Components

Todos os componentes consomem **exclusivamente tokens da Camada B** e implementam integralmente os estados `:hover`, `:active`, `:focus-visible` (`outline: 2px solid var(--accent); outline-offset: 3px; box-shadow: var(--focus-ring)`) e `:disabled` (`opacity: 0.45; cursor: not-allowed`). Alvos de toque mínimos: `44×44px` (`--touch-min`).

- **CTA Primário (Landing Page) — `.cta-pill-arrow` (adaptado de `cta-recipes.css` #3):**
  - Pill `radius: 9999px`, `background: var(--cta-bg)` (`#C8A97E`), texto `#0A0A0A` `font-weight: 600`, badge circular `#0A0A0A` com seta `#FFFFFF` em troca dupla deslizante (`translateX(-150% -> 0)` em `280ms var(--ease-expo)`). Hover escurece para `#A8885E` + sombra `--shadow-brass`. Active: `scale(0.98)`.
- **CTA Primário (Conversão / Confirmação) — `.cta-shimmer` (adaptado de `cta-recipes.css` #2):**
  - Pill/Control `background: linear-gradient(180deg, #1F1F24 0%, #101014 100%)` ou sólido latão em confirmação final, borda `var(--border-accent)`, feixe especular diagonal `skewX(-22deg)` em `780ms var(--ease-expo)` no hover (desligado em `[data-mode="conversion"]` e reduced-motion).
- **CTA Secundário — `.cta-glass` (adaptado de `cta-recipes.css` #8):**
  - Pill `background: var(--cta-secondary-bg)`, `border: 1px solid var(--cta-secondary-border)`, `backdrop-filter: blur(16px) saturate(145%)` (sólido sem blur em conversion mode). Hover eleva borda para `rgba(255,255,255,0.40)` e `translateY(-1px)`.
- **CTA Editorial / Ações de Card — `.cta-editorial` (adaptado de `cta-recipes.css` #9):**
  - Borda `1px solid var(--border-accent)`, uppercase `12px` mono tracking `0.12em`, cortina `scaleX(0 -> 1)` em `320ms var(--ease-cubic)` preenchendo em latão `#C8A97E` com inversão de tinta para `#0A0A0A`.
- **Card de Serviço (Hairline Row / Grid — 18 serviços reais):**
  - Container subdividido por hairlines `1px` (`gap: 1px; background: var(--border)`), fundo `--surface` (`#121212`), padding `20px 24px`. Nome em `Inter 600` `16px`, categoria + duração em `JetBrains Mono 11px` (`30 MIN`), preço tabular em latão `#C8A97E` `18px` (`R$ 55,00`). Quando há `Promotion` ativa: badge pill amber `PROMO` + preço antigo riscado `--text-muted` + novo preço destacado. Hover: `--sheen-brass` + seta desloca `translateX(4px)`.
- **Card de Pacote Promocional (3 pacotes reais):**
  - Radius `12px`, padding `24px`, validade explícita (`30 DIAS · ATIVAÇÃO PRESENCIAL`), cálculo unitário real (`De R$ 55,00 por R$ 37,50 cada`). O pacote recomendado (**4x Cortes e Barba — R$ 150,00**) inverte contraste para obsidian `#0A0A0A` com borda latão `1.5px solid #C8A97E` dentro da dobra clara `#F4F3EF`.
- **Card de Barbeiro (`Thiago` & `Gustavo`):**
  - Retrato vertical `aspect-ratio: 3 / 4`, `object-fit: cover; object-position: 50% 18%` (proteção integral do rosto/olhos) usando os retratos reais tratados (`public/images/thiago-editorial.png` e `public/images/gustavo-editorial.png`). Os 60% superiores permanecem 100% limpos; o scrim `--scrim-portrait` ocupa apenas o terço inferior para nome (`Syne 700`), cargo factual (`Dono · Barbeiro` para Thiago / `Barbeiro` para Gustavo), linha de descrição restrita aos fatos da `SPEC.md` (ou marcador explícito de pendente de confirmação — **proibido inventar títulos, especialidades ou bios**) e CTA direto `/agendar?barber=<slug>`. Hover: `scale(1.03)` suave na foto (`520ms var(--ease-expo)`) + borda `--border-accent-strong`.
- **Slider Antes & Depois (Landing Page):**
  - Container `aspect-ratio: 4 / 3` (mobile `4 / 5`), `radius: 12px`, `border: 1px solid var(--border)`, `touch-action: pan-y` para arraste horizontal suave no dedo + controle `<input type="range" min="0" max="100" aria-label="Comparar antes e depois">` acessível por teclado (`ArrowLeft`/`ArrowRight`), alça central circular `44×44px` em `#C8A97E` com tinta `#0A0A0A`.
  - **Transparência obrigatória de mídia (até chegarem fotos reais):** Proibido usar promessas de resultado real ou atribuir imagens ilustrativas/provisórias a clientes ou barbeiros. Exibir obrigatoriamente o rótulo visível `"Demonstração ilustrativa gerada por IA"` no par 1 (`antes-depois-1-*`) e `"Prévia provisória — tratamento de imagem"` no par 2 (`antes-depois-2-*`).
- **Controles de Agendamento (`/agendar` e `/painel`):**
  - Chips de horário (`08:00`, `08:30`...): `min-height: 44px`, `radius: 10px`, `JetBrains Mono 14px tabular-nums`. Selecionado: `bg: #C8A97E`, `color: #0A0A0A`, `font-weight: 700`. Indisponível: `opacity: 0.35`, `text-decoration: line-through`, `disabled`.
  - Inputs de formulário: `min-height: 48px`, `radius: 10px`, fundo `--surface-elevated` (`#18181B`), borda `1px solid var(--border)`, foco `border-color: var(--accent)` + `--focus-ring`, feedback de erro com borda `--status-danger` + texto inline legível.
- **Ícones:** Sistema único minimalista em **SVG inline com `stroke-width: 1.5px`**, `stroke-linecap="round"`, `stroke-linejoin="round"` (Lucide-compatible), herdados via `currentColor`.
- **Cobertura Obrigatória de Estados (5 + 3 — Open Design `craft/state-coverage`):**
  - **Superfícies de dados:** `Loading` (skeleton pulsante em `#18181B` → `#222226`), `Empty` (mensagem direta + ação de saída), `Error` (alerta com borda `--status-danger` + ação `"Tentar novamente"` ou atualização automática de grade em `SLOT_UNAVAILABLE`), `Populated` (dados reais do PostgreSQL), `Edge` (ex.: serviço de `75 min` sem bloco contínuo no fim do expediente, pacote expirado ou com `0` créditos).
  - **Formulários:** `Untouched`, `Dirty-valid` (check sutil + botão habilitado), `Submitted-pending` (spinner inline + `aria-busy="true"` + botão travado contra duplo clique).

---

## Motion

Regra de orçamento: **comece pelo mais leve que resolve**. Toda a Landing Page roda em **CSS + WAAPI + `IntersectionObserver`** (zero GSAP/Lenis obrigatório, garantindo TTI instantâneo e 60fps constantes em celulares intermediários).

- **Entrada editorial (`[data-reveal]`):** `opacity: 0 -> 1` + `transform: translateY(20px) -> translateY(0)` em `720ms cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-expo`), disparado uma única vez via `IntersectionObserver({ threshold: 0.12, rootMargin: "0px 0px -10% 0px" })`. Stagger entre cards: `60ms` (`--stagger-cards`); entre etapas/linhas de Hero: `100ms` (`--stagger-steps`).
- **Hover de controles e CTAs:** `180ms` a `280ms` com `cubic-bezier(0.2, 0.8, 0.2, 1)` (`--ease-ui`) ou `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-expo`). Apenas propriedades compositoras (`transform`, `opacity`, `background-color`, `border-color`).
- **Validação de formulário:** `@keyframes minimal-shake` (`25% { translateX(-4px) } 75% { translateX(4px) }`, `280ms`, inspirado em `@keyframes treme` da Hodiie).
- **Receitas do cofre aplicadas (`03-motion-cta-prompts-code/naocodei-free-code.md` + `cta-recipes.css`):**
  - `a02` (subir e aparecer no scroll) · `a05` (cascata por índice `--i`) · `a12` (accordion `grid-template-rows: 0fr -> 1fr`) · `.cta-pill-arrow` · `.cta-shimmer` · `.cta-glass` · `.cta-editorial`.
- **Segurança contra `opacity: 0` preso (P0):** Elementos `[data-reveal]` iniciam **visíveis por padrão** no CSS base (`opacity: 1; transform: none`). A ocultação inicial só é aplicada quando o JS adiciona `html.js-reveal-ready` (e com fallback de segurança `timeout 1200ms`). Se o JS falhar ou estiver desativado, 100% do conteúdo permanece visível.
- **Reduced Motion obrigatório:** `@media (prefers-reduced-motion: reduce)` zera durações (`0.001ms`), desliga keyframes e força `[data-reveal] { opacity: 1 !important; transform: none !important; }`. No JS, verificar `window.matchMedia('(prefers-reduced-motion: reduce)').matches` antes de iniciar qualquer animação.

---

## WebGL & Effects

- **Decisão explícita:** **Nenhum WebGL / Three.js / UnicornStudio.** O produto é uma barbearia minimalista de serviço local com conversão primária em celular 4G; shaders 3D adicionariam peso sem reforçar a confiança real (fotografia real + disponibilidade real vencem 3D abstrato).
- **Efeitos atmosféricos permitidos (somente Landing Page `/`, Camada C opt-in):**
  1. **Gradiente radial sutil em latão** atrás do CTA final (`radial-gradient(600px circle at 50% 0%, rgba(200,169,126,0.10), transparent 70%)`).
  2. **Grain arquitetônico CSS/SVG inline** (`opacity: 0.035`, `pointer-events: none`, sem loop de animação).
  3. **Backdrop blur** (`blur(18px) saturate(120%)`) exclusivamente na cápsula do Header e em painéis sobre fotografia.
  4. **Marca d'água `m` + display outline hollow** (motivo visual observado nos posts reais da Minimal).
- **Fallback e modo conversão:** Em `[data-mode="conversion"]` (`/agendar`, `/minha-conta`, `/painel`), `--glass-blur: none`, `--grain-opacity: 0`, `--shadow-brass: none`, zero efeitos decorativos.

---

## Guardrails

- Do not flatten the source into a generic card grid — use `1px` hairline grids, asymmetric splits (`7/5`, `4/8`), and intentional tonal ruptures.
- Do not swap the color mode away from dark obsidian `#0A0A0A` / `#050505` as the brand anchor; light stone `#F4F3EF` is strictly reserved for intentional tonal rupture folds (Packages and Schedule/Location).
- Preserve the first viewport signal, focal object, and visual density.
- Keep buttons, cards, and badges aligned to the declared radius (`12px` card / `10px` control / `9999px` pill) and hairline border language.
- **Anti-AI-Slop P0:** Zero indigo/violet (`#6366F1`, `#4F46E5`, `#8B5CF6`, `#6C63FF`), zero purple→blue trust gradients, zero decorative status pills ("System Operational"), zero oversized eyebrows, zero stock illustrations.
- **Hero Mobile Protection (`390×844`):** Zero text or badge over portrait faces/eyes/hair; CTA visible above the fold; `scrollWidth <= 390`; bottom sticky CTA hidden while Hero is visible.
- **Zero stuck `opacity: 0`:** Content must render visible with JS disabled and with `prefers-reduced-motion: reduce`.
- **Integridade de dados (`SPEC.md`):** Somente dados reais da Minimal Barbearia (18 serviços, 3 pacotes, Thiago `ADMIN`, Gustavo `BARBER`, Rua Fernão Dias 308A — Perdões/MG, `(35) 99881-0820`, horários reais, nota 5.0 e depoimentos reais de Leonardo H. de Jesus e Lucas Dos Santos Silva). Proibido inventar métricas, prêmios, depoimentos, lorem ipsum ou CTAs genéricos ("Clique aqui", "Saiba mais", "Enviar").
- **Escopo negativo:** Nunca exibir botão/integração de WhatsApp no `/painel` do barbeiro; nunca adicionar checkout/gateway de pagamento online.
- **Tratamento de retratos (`SPEC.md` §2.2):** Ao tratar `thiago.jpg` e `gustavo.png` para fundo *low-key* obsidian (`public/images/thiago-editorial.png` e `public/images/gustavo-editorial.png`), preservar 100% a fisionomia real dos barbeiros e enquadrar em `3:4` com `object-position: 50% 18%`. Não inventar títulos, especialidades ou bios além dos papéis reais da `SPEC.md` (`Dono · Barbeiro` para Thiago; `Barbeiro` para Gustavo).
- **Honestidade de Antes & Depois (`MEDIA_MANIFEST.md`):** Nunca prometer resultado real enquanto houver mídia ilustrativa/provisória. Exigir os rótulos `"Demonstração ilustrativa gerada por IA"` (par 1) e `"Prévia provisória — tratamento de imagem"` (par 2) até chegarem fotos reais.

---

## Tokens CSS — 4 camadas Open Design

> Arquivo compilado pronto para importação em Next.js / Tailwind v4: [`src/styles/tokens.css`](./src/styles/tokens.css). Todos os valores abaixo estão sincronizados 1:1 com `tokens.css`.

```css
:root {
  /* ── A1 · Identity & Structure ── */
  --brand-void:          #050505; /* observed */
  --brand-bg:            #0A0A0A; /* observed */
  --brand-surface:       #121212; /* observed */
  --brand-surface-2:     #18181B; /* observed */
  --brand-surface-3:     #222226; /* inferred */
  --brand-light-bg:      #F4F3EF; /* inferred */
  --brand-light-surface: #FFFFFF; /* observed */
  --brand-ink:           #FFFFFF; /* observed */
  --brand-ink-soft:      #E8E6E1; /* observed */
  --brand-muted:         #A1A1AA; /* observed */
  --brand-subtle:        #8C8C96; /* inferred */
  --brand-ink-on-light:  #0A0A0A; /* observed */
  --brand-muted-on-light:#52525B; /* inferred */
  --brand-primary:       #C8A97E; /* observed */
  --brand-primary-2:     #A8885E; /* observed */
  --brand-primary-light: #DEC39B; /* inferred */
  --brand-line:             rgba(255, 255, 255, 0.12); /* observed */
  --brand-line-strong:      rgba(255, 255, 255, 0.22); /* observed */
  --brand-line-gold:        rgba(200, 169, 126, 0.22); /* observed */
  --brand-line-gold-strong: rgba(200, 169, 126, 0.52); /* inferred */
  --brand-line-light:       rgba(10, 10, 10, 0.14);    /* inferred */
  --font-display-base: "Syne", "Arial Black", system-ui, sans-serif;         /* inferred (origem sem autorreferência para @theme inline) */
  --font-sans-base:    "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; /* observed */
  --font-mono-base:    "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace; /* observed */
  --font-body:         var(--font-sans-base);
  --max: 1320px; --max-narrow: 720px; --lado: clamp(16px, 2.6vw, 48px); --sec: clamp(64px, 8vw, 128px);

  /* ── A2 · Fallback & Motion Primitives ── */
  --ease-expo:   cubic-bezier(0.16, 1, 0.3, 1);     /* observed */
  --ease-quiet:  cubic-bezier(0.22, 1, 0.36, 1);    /* observed */
  --ease-ui:     cubic-bezier(0.2, 0.8, 0.2, 1);    /* observed */
  --ease-cubic:  cubic-bezier(0.65, 0, 0.35, 1);    /* observed */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* inferred */
  --dur-instant: 120ms; --dur-fast: 180ms; --dur-med: 280ms; --dur-editorial: 720ms; --dur-slow: 850ms;
  --stagger-cards: 60ms; --stagger-steps: 100ms;

  /* ── B · Semantic Slots (consumo exclusivo dos componentes) ── */
  --bg: var(--brand-bg); --bg-deep: var(--brand-void);
  --surface: var(--brand-surface); --surface-elevated: var(--brand-surface-2); --surface-hover: var(--brand-surface-3);
  --text: var(--brand-ink); --text-soft: var(--brand-ink-soft); --text-muted: var(--brand-muted); --text-subtle: var(--brand-subtle);
  --accent: var(--brand-primary); --accent-hover: var(--brand-primary-2); --accent-light: var(--brand-primary-light); --accent-ink: var(--brand-ink-on-light);
  --border: var(--brand-line); --border-strong: var(--brand-line-strong); --border-accent: var(--brand-line-gold); --border-accent-strong: var(--brand-line-gold-strong);
  --cta-bg: var(--accent); --cta-bg-hover: var(--accent-hover); --cta-fg: var(--accent-ink);
  --focus-ring: 0 0 0 3px color-mix(in srgb, var(--accent) 42%, transparent);
  --radius-card-base: 12px; --radius-ctl-base: 10px; --radius-pill-base: 9999px; --radius-ctl: var(--radius-ctl-base); --touch-min: 44px;

  /* ── C · Brand Extensions (opt-in na Landing Page `/`, desligado em `[data-mode="conversion"]`) ── */
  --glass-bg: rgba(10, 10, 10, 0.62); --glass-bg-nav: rgba(10, 10, 10, 0.78);
  --glass-border: rgba(255, 255, 255, 0.14); --glass-blur: blur(18px) saturate(120%);
  --shadow-card: 0 20px 50px -24px rgba(0, 0, 0, 0.85);
  --shadow-brass: 0 14px 36px -14px rgba(200, 169, 126, 0.30);
  --sheen-brass: linear-gradient(135deg, rgba(200, 169, 126, 0.09) 0%, transparent 52%);
  --grain-opacity: 0.035;
}
```

---

## Plano de Dobras da Landing Page (`/`, Fold 0 → Footer)

| Fold | Papel | Fundo / Tom | Receita do PLAYBOOK §3 | Conteúdo Real (`SPEC.md`) | CTA da Dobra (1ª pessoa / específico) |
|---|---|---|---|---|---|
| **0** | Header Flutuante | Glass `rgba(10,10,10,0.78)` + `blur(18px)` | Cápsula glass (Hodiie Fold 0) | Logo circular `m` + `MINIMAL` · Links: `Serviços`, `Pacotes`, `Barbeiros`, `Horários` · `Minha Conta` | `Agendar horário` → `/agendar` |
| **1** | Hero Editorial | Pitch `#050505` + foto *low-key* | 1A Assimétrico `58/42` + marca d'água `m` | Eyebrow `PERDÕES · MG · RUA FERNÃO DIAS, 308A` · H1 `Corte preciso. Visual sem excesso.` · Prova real `★ 5.0 AppBarber` | Primário: `Agendar meu horário →` (`/agendar`) · Secundário: `Ver serviços e pacotes` (`#servicos`) |
| **2** | Prova Social & Experiência | Grafite `#121212` | Faixa hairline `1px` 4 colunas + citações reais (Blueprint E) | 4 comodidades reais (Climatizado, Café cortesia, Wi-Fi, Ambiente de espera) + nota **5.0** + citações reais de *Leonardo H. de Jesus* e *Lucas Dos Santos Silva* | — (foco em credibilidade imediata) |
| **3** | Serviços & Promoções Ativas | Obsidian `#0A0A0A` | Catálogo com Tabs pill + grid hairline `1px` (PLAYBOOK §3 Fold 5) | 18 serviços reais vindos do PostgreSQL filtrados por categoria (`Todos`, `Cabelo`, `Barba`, `Combos`, `Acabamento`, `Estética`) + promoções ativas com badge amber e preço riscado | Por linha: `Agendar →` (`/agendar?service=<id>`) |
| **4** | Pacotes Promocionais | **Ruptura Clara `#F4F3EF`** (`[data-surface="light"]`) | Pricing 3 tiers com card central contrastado (PLAYBOOK §3 Fold 7) | 3 pacotes reais: `Pacote 4 Cortes` (R$ 100), **`4x Cortes e Barba` (R$ 150 — destaque obsidian)**, `Pacote 4 Barbas` (R$ 70). Aviso claro: validade 30 dias, ativação presencial na barbearia | `Quero garantir meu pacote` (`/agendar`) + `Ver saldo em Minha Conta` (`/minha-conta`) |
| **5** | Profissionais | Grafite `#121212` | Split editorial `6/6` com retratos `3:4` (Blade & Co. Team) | **Thiago** *(Dono · Barbeiro)* e **Gustavo** *(Barbeiro)* — retratos reais tratados (`public/images/thiago-editorial.png` e `public/images/gustavo-editorial.png`) preservando fisionomia, 60% superior limpo, sem títulos ou bios inventadas | `Agendar com Thiago →` (`/agendar?barber=thiago`) · `Agendar com Gustavo →` (`/agendar?barber=gustavo`) |
| **6** | Galeria Antes & Depois | Obsidian `#0A0A0A` | Comparativo interativo touch-friendly + seletor de trabalhos | Slider comparativo interativo (`pointer` + teclado) com rótulos obrigatórios até chegarem fotos reais: `"Demonstração ilustrativa gerada por IA"` (par 1) e `"Prévia provisória — tratamento de imagem"` (par 2); sem prometer resultado real nem atribuir a clientes/barbeiros | `Agendar meu horário →` (`/agendar`) |
| **7** | Localização, Horários & Pagamentos | **Ruptura Clara `#F4F3EF`** (`[data-surface="light"]`) | Split `5/7` com tabela branca hairline inspirada em `post-05-horarios.jpg` | `Rua Fernão Dias, 308A — Centro, Perdões/MG` (Perto do CB Supermercados) · Seg–Sex `08:00 às 20:00` · Sáb `08:00 às 18:00` · Dom Fechado · Tel `(35) 99881-0820` · Pagamento presencial (Dinheiro, Pix, Débito, Crédito) | `Abrir no Google Maps ↗` (`-21.09706497,-45.09000778`) |
| **8** | CTA Final | Grafite `#121212` + glow radial latão sutil | Card editorial centralizado de conversão direta | H2 `Escolha o serviço e garanta sua cadeira em segundos.` · Micro-garantia: *Sem cadastro prévio para ver horários · Pagamento só na barbearia* | `Reservar meu horário agora →` (`/agendar`) |
| **9** | Footer Contrastado | **Pitch `#050505`** + hairline superior latão | Footer contrastado 4 colunas (Hodiie Fold 10 + Blade & Co.) | Marca circular `m` + `MINIMAL BARBEARIA` · Links úteis (`/agendar`, `/minha-conta`, `/painel`) · Endereço, telefone, `@minimalbarbearia` · Pagamentos presenciais | — |

**Mobile `390×844`:** Ordem do Hero = Eyebrow → H1 → Subcopy → CTA Primário `width: 100%` → Prova 5.0 → Foto *low-key* em bloco `16:10` abaixo sem texto sobre rostos. Barra fixa inferior (`position: fixed; bottom: 0; padding-bottom: env(safe-area-inset-bottom)`) contendo botão `Agendar meu horário →` só entra com `opacity: 1` quando o Hero sai da viewport. O que some no mobile: links horizontais do Header (movidos para drawer limpo) e marca d'água lateral de fundo.

---

## Modo Ultra-Leve de Conversão (`/agendar`, `/minha-conta`, `/painel`)

Aplicar `data-mode="conversion"` no wrapper raiz das rotas autenticadas e de agendamento. Mantém **100% da identidade cromática e tipográfica** (`#0A0A0A`, `#121212`, `#18181B`, `#FFFFFF`, `#C8A97E`, `Syne` + `Inter` + `JetBrains Mono`), eliminando todo custo de GPU/animação para operação instantânea em celular 4G:

1. **Zero efeitos pesados:** `backdrop-filter: none`, `grain: 0`, sem parallax, sem shimmer contínuo, sem scroll reveal demorado. Transições fixadas em `120ms–150ms`.
2. **`/agendar` (4 passos sem barreira de login):**
   - Stepper horizontal compacto no topo (`1. Serviços` → `2. Barbeiro` → `3. Horário` → `4. Confirmar`).
   - Rodapé fixo (`sticky bottom-0`) exibindo contagem de serviços, duração somada (`60 min`), valor total em tabular mono (`R$ 55,00`) e botão `Continuar →` (`height: 48px`).
   - No Passo 3, grade de horários em 4 colunas mobile (`min-height: 44px` por slot), atualização automática em caso de `SLOT_UNAVAILABLE` com banner inline `--status-danger`.
   - No Passo 4, botão **Continuar com Google** (alto contraste branco `#FFFFFF` com tinta `#0A0A0A`) + formulário E-mail/Senha/Nome/Telefone preservando todo o carrinho.
3. **`/minha-conta` (Área do Cliente):**
   - Abas pill simples: `Próximos`, `Meus Pacotes`, `Histórico`.
   - Card de pacote ativo exibe barra de progresso de créditos (`3 de 4 disponíveis`), data de validade exata em `America/Sao_Paulo` e alerta visual quando expirado/zerado.
   - Ações `Remarcar` (outline) e `Cancelar` (ghost `--status-danger`) com diálogo de confirmação claro.
4. **`/painel` (Barbeiros & Admin — RBAC visual):**
   - **Visão `BARBER` (Gustavo + aba "Minha Agenda" do Thiago):** Linha do tempo vertical mobile-first com o **próximo cliente em card elevado** (`border-left: 3px solid #C8A97E`) e barra de status 1-toque (`Confirmado` → `Em Atendimento` → `Concluído` / `Faltou` / `Cancelado`). Abas: `Agenda`, `Meus Horários` (escala semanal + horários extras + travas), `+ Encaixe`. **Proibido qualquer botão de WhatsApp.**
   - **Visão `ADMIN` (Thiago):** Adiciona navegação estruturada (`Agenda Geral`, `Serviços`, `Promoções`, `Pacotes & Créditos`, `Equipe & Regras`) com tabelas/listas densas em `1px` hairline, badges de status semânticos e KPIs operacionais diretos em `JetBrains Mono tabular-nums`.

---

## Registro de Evidência

| Decisão | Valor | Origem | Fonte no Cofre / Workspace |
|---|---|---|---|
| Fundo pitch & obsidian | `#050505` / `#0A0A0A` | `observed` | `assets-originais/referencias-posts/post-01..06` · `01-asimov-ds/systems/barbershop-landing-51-design-system.md` §2 · `SPEC.md` §2.1 |
| Superfícies grafite | `#121212` / `#18181B` | `observed` | `02-aura-build/extracted/design-systems/immersive-worlds.DESIGN.md` · `SPEC.md` §2.1 |
| Acento metálico latão | `#C8A97E` / `#A8885E` | `observed` | `01-asimov-ds/systems/barbershop-landing-51-design-system.md` §2 (`--gold` / `--gold-dark`) + lâmina JRL em `post-03`/`05`/`06` |
| Tinta primária e secundária | `#FFFFFF` / `#E8E6E1` / `#A1A1AA` | `observed` | `immersive-worlds.DESIGN.md` + `barbershop-landing-51-design-system.md` §2 + posts Minimal |
| Ruptura tonal clara | `#F4F3EF` / `#FFFFFF` / `#0A0A0A` | `inferred` | Síntese de `post-05-horarios.jpg` (`observed` bloco branco), Hodiie `#F3F3F1` (`observed`) e `immersive-worlds` `#F8F7F4` (`observed`) |
| Hairline divisória | `rgba(255,255,255,0.12)` / `rgba(200,169,126,0.22)` | `observed` | `04-templates-showcases-refs/ref-hodiie-odontologia.md` §2 + `barbershop-landing-51-design-system.md` §2 |
| Tipografia Display | `Syne` `600/700/800` `-0.03em` | `inferred` | Adaptação geométrica larga para web dos títulos estendidos `observed` em `post-01..06` + diretriz `SPEC.md` §2.1 |
| Tipografia Body & Mono | `Inter` + `JetBrains Mono` | `observed` | `ref-hodiie-odontologia.md` §3 · `barbershop-landing-51-design-system.md` §3 · `immersive-worlds.DESIGN.md` |
| Curvas de Motion | `cubic-bezier(0.16,1,0.3,1)` · `(0.22,1,0.36,1)` · `(0.2,0.8,0.2,1)` · `(0.65,0,0.35,1)` | `observed` | `ref-hodiie-odontologia.md` §6 · `PLAYBOOK-FRONTEND-ELITE.md` §4.2 · `cta-recipes.css` L39–41 |
| Arquétipos de CTA | `.cta-pill-arrow`, `.cta-shimmer`, `.cta-glass`, `.cta-editorial` | `observed` | `03-motion-cta-prompts-code/cta-recipes.css` (adaptado aos tokens Camada B da Minimal) |
| Glass Header & Gutter | `blur(18px) saturate(120%)` · `clamp(16px,2.6vw,48px)` | `observed` | `ref-hodiie-odontologia.md` §2 & §4 · `barbershop-landing-51-design-system.md` §4 |
| Motivos da marca | Monograma circular cursivo `m` + display outline hollow | `observed` | `assets-originais/logo.jpg` · `post-01-onde-fica.jpg` · `post-03-estrutura.jpg` · `post-06-redes.jpg` |
| Modo conversão ultra-leve | `[data-mode="conversion"]` (sem blur/grain, `≤150ms`) | `inferred` | Requisito de performance 4G de `SPEC.md` §2.1 para `/agendar`, `/minha-conta` e `/painel` |

**Assinatura:** `fe-art-director` (Antigravity) em `2026-11-27` · pronto para auditoria visual de `qa-gatekeeper-minimal`.
