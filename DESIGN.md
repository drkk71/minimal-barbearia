---
version: "minimal-barbearia-v2-monochrome-3d"
name: "Minimal Barbearia Design System (P&B + Cromo + 3D)"
description: "Identidade digital monocromática P&B + Cromo com palco Hero Three.js 3D interativo da Minimal Barbearia (Perdões/MG) para conversão direta em /agendar sem atrito."
colors:
  primary: "#FFFFFF"
  secondary: "#F5F5F4"
  accent: "#D4D4D8"
  background: "#050505"
  surface: "#0C0C0E"
  text-primary: "#FFFFFF"
  text-secondary: "#A1A1AA"
  border: "#27272A"
typography:
  display-lg:
    fontFamily: "Instrument Serif"
    fontSize: "clamp(2.5rem, 6.2vw, 5.25rem)"
    fontWeight: 400
    lineHeight: "0.98"
    letterSpacing: "-0.02em"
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
  card: "14px"
  control: "10px"
  pill: "9999px"
components:
  card:
    background: "Use --surface (#0C0C0E) ou --surface-elevated (#141417) com hairline 1px (--border / #27272A) e reflexo cromo sutil (--sheen-chrome) apenas em destaque."
    radius: "14px (--radius-card)"
  button:
    background: "Primário sólido Branco Puro (--cta-bg #FFFFFF) com tinta #050505 (hover Prata/Cromo #E4E4E7); secundário liquid-glass ou outline cromo sobre escuro. ZERO setas em qualquer botão ou CTA."
    radius: "9999px (--radius-pill) para CTAs da Landing Page; 10px (--radius-ctl) para horários e inputs no /agendar e /painel."
---

# Minimal Barbearia Design System (v2 — P&B + Cromo + 3D)

Source: `assets-originais/logo.jpg` + `assets-originais/referencias-posts/post-01-onde-fica.jpg` até `post-06-redes.jpg` + `frontend-mastery/02-aura-build/extracted/design-systems/aether-the-new-frontier.DESIGN.md` + `aether-architects.DESIGN.md` + `frontend-mastery/01-asimov-ds/systems/noir-luxury-fragrance-design-system.md` (NOIR) + `grotesk-zero-45-design-system.md` (Grotesk Zero) + `frontend-mastery/03-motion-cta-prompts-code/motionsites-ai.md` + `scrolltide-prompts.md` (§5.1–§5.6) + `naocodei-free-code.md` (`j04`, `j12`, `j14`, `j31`, `a02`, `a05`, `a10`, `a12`, `a17`, `a30`) + `cta-recipes.css` + `frontend-mastery/04-templates-showcases-refs/ref-hodiie-odontologia.md` (Polo A) + referência AppBarber (`C:\Users\j7\.overclock-app\dropped\1795841519182-image.png`).
Author: Frontend Art Director (`Antigravity`). Data: `2026-11-28`.
Tags: barbearia, monocromático, preto-e-branco, cromo, three-js, webgl, alta-conversão, mobile-first, perdões-mg.

---

## Overview

- **Negócio / produto:** **Minimal Barbearia** — barbearia contemporânea em Perdões/MG (`Rua Fernão Dias, 308A — Centro`, perto do CB Supermercados, CEP `37260-000`), operação real conduzida por **Thiago** (`ADMIN` + barbeiro) e **Gustavo** (`BARBER`), 18 serviços reais (`R$ 15,00` a `R$ 60,00`, durações `15` a `75 min`), promoção recorrente **Seg–Qua (`-R$ 5,00`)**, 3 pacotes promocionais de 30 dias (`R$ 70,00` a `R$ 150,00`), estrutura totalmente climatizada, ambiente exclusivo de espera, Wi-Fi disponível *(e `"café cortesia"` presente no `post-03-estrutura.jpg`, sinalizado explicitamente como **aguardando confirmação final do dono** se permanece ou sai)*, nota média **5.0** no AppBarber.
- **Público:** Homens de Perdões e região que valorizam precisão estética, ambiente limpo e pontual, e desejam escolher serviço, barbeiro e horário pelo celular em segundos — no padrão fluido do AppBarber, porém com identidade monocromática própria da Minimal.
- **Ação única da página:** **Agendar horário online** em `/agendar` (com entrada direta por profissional `/agendar?barber=thiago` ou `/agendar?barber=gustavo`). Pagamento 100% presencial (Dinheiro, Pix, Débito, Crédito); sem gateway online e sem botão de WhatsApp no `/painel`.
- **Polo de referência BR:** **Polo A — Hodiie Odontologia** (`ref-hodiie-odontologia.md`) — escolhido pela conversão direta sem rodeios, cápsula glass flutuante, hairlines de `1px`, contraste arquitetônico e ausência total de adornos genéricos.
- **DS Asimov & Aura de referência (combinados ao cofre `oc-frontend-vault`):**
  - **Aura `DESIGN.md` principal:** `aether-the-new-frontier.DESIGN.md` + `aether-architects.DESIGN.md` (`#050505`, `#FFFFFF`, `#A1A1AA`, `#27272A`, `Inter`, `JetBrains Mono`) — 100% monocromático, zero cor quente ou genérica.
  - **DS Asimov principais:** `noir-luxury-fragrance-design-system` (**NOIR** — palco WebGL Three.js r160 com ACES tone mapping, vinheta radial, fallback estático `glFail`, header glass `blur(22px)` e line-reveal mascarado) + `grotesk-zero-45-design-system` (**Grotesk Zero** — brutalismo tipográfico monocromático suíço, hairlines `1px`, grain SVG e ritmo de contraste puro).
- **Decisão Keep / Change / Do-Not-Copy (contrato estrito após crítica do dono):**
  - **Keep:** Paleta **100% Preto Puro, Grafite, Prata/Cromo e Branco Puro** (`#000000`, `#050505`, `#0C0C0E`, `#141417`, `#FFFFFF`, `#F4F4F5`, `#D4D4D8`, `#A1A1AA`, `#27272A`) observada nos 6 posts reais da Minimal e em `aether-the-new-frontier`; **Barber Pole 3D P&B cromado** do `post-01-onde-fica.jpg` elevado a cena Three.js 3D real no Hero; tipografia editorial serifada de alto contraste + wordmark sólido sutil ao fundo + monograma circular `m`; bloco branco de horários com divisórias pretas do `post-05-horarios.jpg`.
  - **Change:** Removido **100%** qualquer vestígio de dourado, latão, amarelo ou bege da v1. Removidas **100%** todas as setas (`→`, `->`, `↗`) de botões e CTAs. Removida integralmente da Landing Page a dobra pesada `"Serviços pensados no detalhe"` (catálogo completo migrado para a experiência visual do `/agendar`, mantendo na LP destaque enxuto da promoção Seg–Qua `-R$ 5`). Substituído o slider de Antes & Depois por **apenas 2 fotos lado a lado** em moldura editorial. Redesenhado `/agendar` no padrão direto do AppBarber (sem stepper 1–4 e sem chips de categoria) com modal dedicado de Login & Cadastro ao confirmar.
  - **Do-Not-Copy:** Zero tons quentes/dourados/bege (nem de NOIR nem de Blade & Co.), zero vermelhão (Grotesk Zero), zero azul AppBarber no tema do `/agendar` (traduzir a ergonomia do AppBarber para P&B + Cromo puro), zero indigo/violeta, zero nomes/preços/bios/métricas inventados, zero WhatsApp no `/painel`, zero gateway online.

---

## Composition

Use os previews das Etapas 2 e 3 e [`src/styles/tokens.css`](./src/styles/tokens.css) como fonte da verdade visual e técnica.

- **First viewport — conceito “Ícone editorial”:** Hero `min-height: 100svh`, fundo contínuo `#050505`, sem card, borda, cantos ou HUD. Canvas transparente (`alpha: true`, `setClearColor(0x000000, 0)`) e fallback SVG inline flutuam no mesmo palco. Wordmark sólido `MINIMAL` com opacidade `0.05`, atrás do objeto.
  - **Desktop 1440×900:** copy à esquerda com largura máxima `680px`, H1 `Instrument Serif 400` em `clamp(64px, 6.7vw, 104px) / 0.98`, tracking `-0.02em`, branco sólido. Apenas `minimal.` em itálico. Objeto cromado amplo à direita, luz de estúdio e reflexos prateados. Scrim à esquerda protege contraste acima de `7:1`.
  - **Mobile 375×667 e 390×844:** header fixo compacto de `52px`; objeto livre na zona superior/direita, palco absoluto de `48svh` (em telas até `700px` de altura: `42svh`, top `54px`), sem reservar caixa no fluxo. Copy ancorada na base com scrim escuro inferior, H1 `clamp(44px, 12vw, 56px) / 0.98`, eyebrow `10px`, lead `14px / 1.45`, CTA branco `54px` e link `Ver pacotes` com alvo `44px`. Prova compacta `★ 5.0 no AppBarber · Seg–Qua -R$ 5,00 · Seg–Sáb`. Tudo acima da dobra, `scrollWidth <= innerWidth`.
  - **Interação:** rotação suave automática, arraste horizontal sem captura vertical (`touch-action: pan-y`); pausa fora da tela e com aba oculta. Reduced motion e falha WebGL mostram SVG estático sem moldura.
- **Remoção explícita da grade de serviços na LP (`/`):** A antiga dobra `"Serviços pensados no detalhe"` (grade de 18 serviços com tabs) é **removida por completo** da Landing Page. Todo o catálogo de 18 serviços ganha protagonismo visual interativo com miniaturas P&B no `/agendar`. Na LP, a **promoção Seg–Qua (`-R$ 5,00`)** aparece como faixa/destaque enxuto dentro dos Pacotes (Fold 5) e da Localização/Horários (Fold 6), levando direto para `/agendar`.
- **Ritmo tonal das dobras (regra anti-monotonia: nunca mais de 2 dobras seguidas no mesmo fundo; rupturas em `#F5F5F4` e bloco branco `#FFFFFF`; footer preto puro `#000000`):**
  1. **Fold 0 — Header:** Cápsula flutuante P&B liquid-glass `rgba(5,5,5,0.74)` + `blur(20px)`
  2. **Fold 1 — Hero 3D Cinematográfico:** Preto Puro `#000000` / `#050505` + palco Three.js Barber Pole cromado
  3. **Fold 2 — Profissionais em Destaque (`Thiago` & `Gustavo`):** Grafite `#0C0C0E` com layout editorial assimétrico monumental e retratos de estúdio em cor natural (`v2/thiago-studio-color.png`, `v2/gustavo-studio-color.png`)
  4. **Fold 3 — Transformação (Antes & Depois — apenas 2 fotos):** **Ruptura Tonal Clara `#F5F5F4`** (`[data-surface="light"]`) em galeria limpa de 2 fotos lado a lado (**sem slider**)
  5. **Fold 4 — Espaço & Experiência + Avaliações 5.0 Reais:** Grafite `#0C0C0E` com foto do espaço, comodidades reais *(sinalizando `"café cortesia"` pendente de confirmação do dono)* e 2 depoimentos reais 5.0 do AppBarber
  6. **Fold 5 — Pacotes Mensais (30 dias) + Destaque Promo Seg–Qua (`-R$ 5`):** **Ruptura Tonal Clara `#F5F5F4`** (`[data-surface="light"]`) com cards `#FFFFFF` e card destaque invertido `#050505` para **4x Cortes e Barba**
  7. **Fold 6 — Localização, Horários & Mapa:** Pitch `#050505` com o quadro de horários em **Branco Puro `#FFFFFF` e divisórias pretas `2px`** (fiel ao `post-05-horarios.jpg`), menção da promoção Seg–Qua `-R$ 5` e botão Google Maps
  8. **Fold 7 — FAQ & CTA Final Contrastado + Footer:** FAQ sticky `4/8` em Grafite `#0C0C0E` → Painel CTA Final com borda cromo rotativa (`@property --cta-angle`) e botão branco puro → **Footer em Preto Puro `#000000`** com hairline cromo e wordmark `MINIMAL`.
- **Headings-âncora reais (pt-BR):**
  - H1 Hero: `Corte preciso. Estética minimal.`
  - H2 Profissionais: `Quem assume a cadeira.`
  - H2 Transformação: `Antes e depois no detalhe.` *(exibindo rótulo visível de transparência `"Demonstração ilustrativa"` até chegarem fotos reais)*
  - H2 Espaço & Avaliações: `Conforto de estúdio. Nota 5.0 em Perdões.`
  - H2 Pacotes: `Pacotes de 30 dias. Menos custo por visita.`
  - H2 Localização & Horários: `No centro de Perdões, no seu horário.`
  - H2 FAQ: `Dúvidas diretas antes de agendar.`
  - H2 CTA Final: `Escolha seu horário e garanta sua cadeira.`

---

## Colors

**Exceção explícita solicitada pelo dono:** a UI permanece minimalista em Preto Puro, Grafite, Prata/Cromo e Branco Puro, sem dourado/bege e sem setas. Fotografias de pessoas (Thiago, Gustavo e Antes/Depois) são exibidas em **COR NATURAL**, nunca P&B/grayscale, inclusive no hover; retratos inteiros sem scrim ou texto; nome, cargo e CTA em faixa própria abaixo da foto, preservando rostos e tons naturais. Esta exceção vale para a fotografia, sem introduzir cores quentes na UI.

A paleta da UI é **estritamente monocromática (Preto Puro + Grafite + Prata/Cromo + Branco Puro)**, ancorada em `--brand-black` `#000000`, `--brand-bg` `#050505`, `--brand-surface` `#0C0C0E`, `--brand-surface-2` `#141417`, `--brand-primary` `#FFFFFF`, `--brand-chrome` `#D4D4D8`, `--brand-muted` `#A1A1AA`, `--brand-line-solid` `#27272A` e ruptura clara neutra `--brand-light-bg` `#F5F5F4`. **Proibido qualquer tom dourado, latão, amarelo quente, bege ou indigo/violeta.**

- **Escala escura em 5 degraus de profundidade:**
  - `#000000` (`--brand-black` — palco Hero 3D e Footer)
  - `#050505` (`--brand-void` / `--brand-bg` — canvas padrão)
  - `#0C0C0E` (`--brand-surface` — seções grafite e cards base)
  - `#141417` (`--brand-surface-2` — cards elevados, slots de horário, modal de login)
  - `#1E1E22` (`--brand-surface-3` — hover sutil em controles escuros)
- **Acento primário e escala metálica cromo:**
  - Primário / CTA sólido: **Branco Puro `#FFFFFF`** (`--accent`) com tinta **Preto Pitch `#050505`** (`--accent-ink`)
  - Hover do CTA primário: **Prata Clara `#E4E4E7`** (`--accent-hover`)
  - Acento secundário / Cromo escovado: **`#D4D4D8`** (`--accent-light` / `--brand-chrome`), combinando com gradiente especular `--chrome-gradient` (`#FFFFFF → #D4D4D8 → #71717A → #F4F4F5`) e borda `#27272A` / `rgba(255,255,255,0.12)`
- **Ruptura tonal clara neutra (`[data-surface="light"]`):**
  - Fundo mineral neutro `#F5F5F4` (`--brand-light-bg`), cards `#FFFFFF` (`--brand-light-surface`), tinta `#050505`, secundário `#52525B`, hairline `rgba(5,5,5,0.14)`, CTA invertido `#050505` com texto `#FFFFFF`.
- **Glass (somente Landing Page `/`):**
  - Header: `rgba(5, 5, 5, 0.74)` + `backdrop-filter: blur(20px) saturate(140%)` + borda `1px solid rgba(255, 255, 255, 0.16)` + specular top edge `inset 0 1px 0 rgba(255,255,255,0.22)` (inspirado em MotionSites `.liquid-glass-nav` e NOIR header). Desligado em `[data-mode="conversion"]`.
- **Sombras:** Profundidade negra pura (`0 24px 56px -24px rgba(0,0,0,0.90)`) e reflexo cromo frio sutil (`0 14px 36px -14px rgba(255,255,255,0.22), inset 0 1px 0 rgba(255,255,255,0.28)`).
- **Status semânticos (`/agendar`, `/minha-conta`, `/painel` — zero amarelo/dourado e zero indigo/violeta):**
  - Confirmado / Promo Seg–Qua `-R$ 5` / Ativo: `#34D399` sobre `rgba(52, 211, 153, 0.12)`
  - Em Atendimento / Destaque Prioritário: `#E4E4E7` (cromo brilhante) sobre `rgba(228, 228, 231, 0.12)` com borda `rgba(228, 228, 231, 0.36)`
  - Cancelado / Bloqueado / `SLOT_UNAVAILABLE`: `#F87171` sobre `rgba(248, 113, 113, 0.12)`
  - Concluído / Histórico / Neutro: `#A1A1AA` sobre `rgba(161, 161, 170, 0.12)`
- **Contraste verificado (WCAG 2.1, cálculo exato de luminância relativa via Node):**
  - `#FFFFFF` sobre `#000000`: **21.00:1** (AAA) · sobre `#050505`: **20.38:1** (AAA) · sobre `#0C0C0E`: **19.54:1** (AAA) · sobre `#141417`: **18.39:1** (AAA)
  - `#F4F4F5` sobre `#050505`: **18.54:1** (AAA)
  - `#D4D4D8` sobre `#050505`: **13.79:1** (AAA) · sobre `#0C0C0E`: **13.22:1** (AAA)
  - `#A1A1AA` sobre `#050505`: **7.95:1** (AAA) · sobre `#0C0C0E`: **7.63:1** (AAA) · sobre `#141417`: **7.17:1** (AAA)
  - `#8C8C96` sobre `#050505`: **6.12:1** (AA+)
  - `#050505` sobre CTA primário `#FFFFFF`: **20.38:1** (AAA) · sobre hover `#E4E4E7`: **16.06:1** (AAA) · sobre cromo `#D4D4D8`: **13.79:1** (AAA)
  - `#050505` sobre ruptura clara `#F5F5F4`: **18.68:1** (AAA) · `#52525B` sobre `#F5F5F4`: **7.09:1** (AAA) · `#52525B` sobre `#FFFFFF`: **7.73:1** (AAA)

---

## Typography

- **Display (`--font-display`):** **Instrument Serif 400**, normal e itálico discreto, para H1/H2 e nomes editoriais; `font-synthesis: none`. Hero desktop `clamp(64px, 6.7vw, 104px)` e mobile `clamp(44px, 12vw, 56px)`, `line-height: 0.98`, `letter-spacing: -0.02em`. H2 `clamp(32px, 4.3vw, 58px) / 1.02`. Cards operacionais, horários, marca e CTAs usam Inter 400/500/600/700.
- **Body & UI (`--font-body`):** **`Inter`** (pesos `400`, `500`, `600`, `700`) — corpo `16px / 1.55`, lead `clamp(1rem, 1.25vw, 1.125rem) / 1.5`, botões e controles `14px–15px / 1.0` peso `600` (tracking `-0.01em`).
- **Label / Metadados / Horários / Preços (`--font-mono`):** **`JetBrains Mono`** (pesos `500`, `600`) — eyebrows `11px` uppercase com `letter-spacing: 0.18em` (contidos, nunca superdimensionados); durações (`30 MIN`, `60 MIN`), horários (`08:00`, `10:30`), contadores (`13 horários`) e preços (`R$ 35,00`) sempre com `font-variant-numeric: tabular-nums`.
- **Orçamento de fontes:** Exatamente **2 famílias (`Instrument Serif`, `Inter`) + 1 mono (`JetBrains Mono`)**, carregadas via `next/font/google` com `display: "swap"` e `subsets: ["latin"]`.

---

## Layout

- **Container:** `max-width: 1320px` (`--max`) na Landing Page; `max-width: 720px` (`--max-narrow`) no fluxo focado `/agendar` e `/minha-conta` (até `1160px` no `/painel` desktop); gutter fluido `clamp(16px, 2.6vw, 48px)` (`--lado`).
- **Grid:** 12 colunas em desktop (`gap: 16px` a `24px`); composições assimétricas preferidas: `7/5` no Hero 3D e Localização, `6/6` assimétrico escalonado nos Profissionais (com deslocamento vertical editorial), `6/6` de galeria no Antes & Depois, `4/8` sticky no FAQ e hairlines `1px` (`#27272A` / `rgba(255,255,255,0.12)`) em vez de grids genéricos de cards idênticos.
- **Ritmo vertical:** `padding-block: clamp(64px, 8vw, 128px)` na Landing Page; `clamp(32px, 4.5vw, 64px)` nas rotas de conversão.
- **Breakpoints:** `640px` (`sm`) / `768px` (`md`) / `1024px` (`lg`) / `1280px` (`xl`). **Viewport mobile de referência: `390×844`** com garantia matemática de `scrollWidth <= 390` (zero overflow horizontal).
- **Header (`Fold 0`):** Cápsula flutuante fixa `top: 12px`, `height: 62px` desktop (`56px` mobile), `border-radius: 9999px`, `background: var(--glass-bg-nav)`, `backdrop-filter: var(--glass-blur)`, `border: 1px solid var(--glass-border)`. Máximo 4 links (`Profissionais`, `Espaço`, `Pacotes`, `Horários`) + acesso discreto `Minha Conta` + 1 CTA pill branco puro `Agendar horário` (**sem seta**). No mobile `390px`: marca circular `m` + `MINIMAL` à esquerda; botão compacto `Agendar` (**sem seta**) + botão de menu à direita.
- **Proteção do Hero Mobile (`390×844`):**
  - Título, promessa e CTA primário (`width: 100%`, `min-height: 54px`) ficam **100% acima da dobra** sobre `#050505` limpo; zero texto ou badge sobre rostos; copy pode sobrepor o palco 3D com scrim de contraste.
  - Sem barra fixa inferior duplicada; apenas o header permanece fixo no mobile.

---

## Components

Todos os componentes consomem **exclusivamente tokens da Camada B** e implementam `:hover`, `:active`, `:focus-visible` (`outline: 2px solid var(--accent); outline-offset: 3px; box-shadow: var(--focus-ring)`) e `:disabled` (`opacity: 0.45; cursor: not-allowed`). Alvo de toque mínimo: `44×44px` (`--touch-min`).

**REGRA INVIOLÁVEL DE CTAs:** **PROIBIDO** usar setas (`→`, `->`, `↗`, `ArrowRight`, `ArrowUpRight`) em qualquer botão, CTA ou link de ação do site.

- **CTA Primário Hero & Conversão — `.cta-chrome-primary` (adaptação P&B/Cromo de `.cta-shimmer` + `.cta-magnetic` de `cta-recipes.css` #2 e #5):**
  - Pill `radius: 9999px`, `min-height: 50px`, `padding: 0 28px`, fundo Branco Puro `#FFFFFF` (`--cta-bg`), tinta `#050505` (`--cta-fg`), `Inter 600 15px`.
  - Efeito hover: feixe especular cromo diagonal (`skewX(-22deg)`, `720ms var(--ease-expo)`) + leve elevação `translateY(-2px)` + `--shadow-chrome` + atração magnética opcional em `pointer: fine` (`naocodei j14`/`a30`, amplitude máx. `±6px`). Active: `scale(0.98)`. **Zero setas.**
- **CTA Destaque Borda Cromo — `.cta-conic-chrome` (adaptação P&B/Cromo de `.cta-conic` de `cta-recipes.css` #1):**
  - Usado no painel de CTA Final e em ações de destaque sobre dark: borda `1.5px` animada com `--chrome-ring` (`@property --cta-angle`, `3.6s linear infinite`), núcleo `#0C0C0E`, texto `#FFFFFF`, hover inverte ou acelera o feixe cromo para `1.8s`. **Zero setas.**
- **CTA Secundário — `.cta-glass` (adaptação de `cta-recipes.css` #8):**
  - Pill `background: rgba(255,255,255,0.06)`, `border: 1px solid rgba(255,255,255,0.22)`, `backdrop-filter: blur(16px) saturate(140%)`, texto `#FFFFFF`. Hover eleva fundo para `rgba(255,255,255,0.14)` e borda para `rgba(255,255,255,0.44)`. **Zero setas.**
- **CTA Editorial / Cards de Barbeiro & Pacotes — `.cta-kinetic` / `.cta-editorial` (adaptação de `cta-recipes.css` #4 e #9):**
  - Botão limpo com borda cromo `1px solid var(--border-strong)`, roll vertical de texto (`translateY(-100%)` em `320ms var(--ease-cubic)`) ou cortina horizontal `scaleX(0 -> 1)` preenchendo em `#FFFFFF` com inversão de tinta para `#050505`. **Zero setas.**
- **Cards de Profissionais (Fold 2 — `Thiago` & `Gustavo`):**
  - Composição editorial assimétrica monumental em 2 colunas (desktop com leve desnível vertical de `48px` entre os cards para fugir de simetria rígida):
  - Retrato `aspect-ratio: 4 / 5`, `max-height: none`, `object-fit: cover; object-position: center` usando as novas fotos de estúdio em cor natural (`public/images/v2/thiago-studio-color.png` e `public/images/v2/gustavo-studio-color.png`), `border: 1px solid var(--border-strong)`, `radius: 14px`.
  - A foto inteira permanece livre de texto, scrim e spotlight, inclusive no hover. Índice discreto no canto superior esquerdo; faixa abaixo com `position: static`, fundo `#0e0e0e` e padding `clamp(20px, 2.6vw, 32px)` para cargo, nome e CTA sem seta. Sem bios, especialidades ou prêmios inventados.
- **Galeria Antes & Depois (Fold 3 — apenas 2 fotos, SEM slider):**
  - Grid de 2 colunas lado a lado (`gap: 20px` desktop, empilhado `16px` ou par limpo mobile) sobre a ruptura clara `#F5F5F4`.
  - Cada moldura (`aspect-ratio: 4 / 5`, `radius: 14px`, `border: 1px solid rgba(5,5,5,0.16)`, fundo `#FFFFFF`, padding `10px`) traz legenda técnica em `JetBrains Mono 11px` abaixo da foto: `01 · ANTES DO CORTE` e `02 · DEPOIS DO CORTE`, acompanhada do selo obrigatório e discreto de transparência `"Demonstração ilustrativa"` até chegarem fotos reais de clientes. **Proibido slider/range drag.**
- **Card de Pacote Mensal (Fold 5 — 3 pacotes reais, 30 dias):**
  - Sobre ruptura clara `#F5F5F4`: cards `#FFFFFF` com borda `1px solid rgba(5,5,5,0.14)`, `radius: 14px`, `padding: 28px`, validade explícita (`30 DIAS · ATIVAÇÃO PRESENCIAL`), economia unitária calculada (`De R$ 55,00 por R$ 37,50 cada`).
  - O pacote destaque (**4x Cortes e Barba — R$ 150,00**) inverte para **Preto Pitch `#050505`** com texto `#FFFFFF`, borda cromo `1.5px solid #27272A` e CTA primário branco `#FFFFFF` (`Quero este pacote`, **sem seta**).
  - Abaixo dos 3 cards: barra horizontal compacta em `#050505` destacando a **Promoção Seg–Qua (`-R$ 5,00`)** com botão direto `Agendar com desconto` (`/agendar`, **sem seta**).
- **Quadro de Horários & Localização (Fold 6 — inspirado em `post-05-horarios.jpg`):**
  - Sobre `#050505`: bloco branco puro `#FFFFFF` com cantos `20px` e divisórias internas `2px solid #050505` exibindo `SEGUNDA A SEXTA — 08:00 às 20:00` e `SÁBADO — 08:00 às 18:00` (e linha `DOMINGO — Fechado`), acompanhado do aviso da promoção **Seg–Qua `-R$ 5,00`**, endereço `Rua Fernão Dias, 308A — Centro, Perdões/MG (Perto do CB Supermercados)`, telefone `(35) 99881-0820`, pagamentos presenciais e botão `Abrir no Google Maps` (**sem seta**).
- **FAQ Accordion (Fold 7 — NaoCodei `a12`):**
  - Grid `4/8` (coluna esquerda `position: sticky; top: 96px`), itens separados apenas por hairline `1px solid var(--border)`, abertura fluida via `grid-template-rows: 0fr -> 1fr` (`320ms var(--ease-expo)`), ícone `+` em SVG `1.5px` girando `45°`.
- **Controles do Novo `/agendar` (Catálogo P&B + Cromo e Janelas):**
  - Ver seção dedicada abaixo (`Novo Fluxo /agendar · catálogo e janelas`).
- **Ícones:** Sistema único em **SVG inline `stroke-width: 1.5px`**, `stroke-linecap="round"`, `stroke-linejoin="round"`, herdados via `currentColor`. Nunca usar ícones de seta dentro de botões/CTAs.
- **Cobertura Obrigatória de Estados (5 + 3 — Open Design `craft/state-coverage`):**
  - **Superfícies de dados:** `Loading` (skeleton `#141417` → `#1E1E22` via `a15`), `Empty`, `Error` (borda `--status-danger` + atualização automática em `SLOT_UNAVAILABLE`), `Populated` (PostgreSQL real), `Edge` (serviço `75 min` sem bloco contínuo, pacote expirado/`0` créditos, domingo fechado).
  - **Formulários:** `Untouched`, `Dirty-valid`, `Submitted-pending` (spinner inline + `aria-busy="true"` + trava contra duplo clique).

---

## Motion

Stack calibrada pelo cofre `oc-frontend-vault` (`motionsites-ai.md`, `scrolltide-prompts.md`, `naocodei-free-code.md`): **CSS + WAAPI + `IntersectionObserver`** para toda a UI/dobras + **Three.js** isolado exclusivamente no palco do Hero (Fold 1). Zero GSAP/Lenis pesado carregado nas rotas de conversão.

- **Entrada Hero (Scrolltide §5.1 + NOIR line-reveal):** Linhas do H1 dentro de máscaras `overflow: hidden` sobem `translate3d(0, 105%, 0) -> 0` em `780ms cubic-bezier(0.16, 1, 0.3, 1)` com stagger `90ms` (`--stagger-steps`).
- **Reveal editorial das dobras (`[data-reveal]`, NaoCodei `a02` + `a05`):** `opacity: 0 -> 1` + `translate3d(0, 20px, 0) -> 0` em `720ms var(--ease-expo)` via `IntersectionObserver({ threshold: 0.12, rootMargin: "0px 0px -10% 0px" })`; cascata de cards via `--i` com `60ms` (`--stagger-cards`).
- **Efeitos interativos do cofre aplicados na LP (`/`):**
  - `naocodei j12` (spotlight radial cromo acompanhando `--px`/`--py` em cards escuros de destaque e CTA final — apenas `pointer: fine`)
  - `naocodei j14` / `a30` (atração magnética sutil no CTA primário do Hero — apenas `pointer: fine`)
  - `naocodei j04` (opcional em frase manifesto de transição: palavras acendendo no scroll com janela suave)
  - `naocodei a10` (varredura especular cromo no CTA primário)
  - `naocodei a12` (sanfona `grid-template-rows: 0fr -> 1fr` no FAQ)
  - `naocodei a17` / `motionsites @keyframes marquee-x` (faixa contínua opcional de prova/diferenciais pausando no `:hover`, `30s linear`)
  - `@keyframes minimal-shake` (`25% { translateX(-4px) } 75% { translateX(4px) }`, `280ms`) na validação de formulário do modal de Login.
- **Hover de controles e CTAs:** `180ms` a `280ms` (`--dur-fast` / `--dur-med`), exclusivamente propriedades compositoras (`transform`, `opacity`, `background-color`, `border-color`, `box-shadow`).
- **Segurança P0 contra `opacity: 0` preso:** Elementos `[data-reveal]` iniciam **visíveis por padrão** no CSS base (`opacity: 1; transform: none`). A classe `html.js-reveal-ready` só ativa o estado inicial oculto após hidratação segura, com fail-safe timeout `1200ms`. Sem JS, 100% do conteúdo renderiza visível.
- **Reduced Motion obrigatório:** `@media (prefers-reduced-motion: reduce)` zera durações (`0.001ms`), força `[data-reveal] { opacity: 1 !important; transform: none !important; }`, congela a rotação do Barber Pole 3D (renderizando o fallback estático imediato) e desliga listeners de ponteiro/RAF no JS (`window.matchMedia('(prefers-reduced-motion: reduce)').matches`).

---

## WebGL & Effects

- **Palco Three.js 3D Real no Hero (Fold 1 — inspirado em `post-01-onde-fica.jpg` + `NOIR` + `motionsites-ai.md` + `scrolltide-prompts.md` §4.3 `Mercury` & §5.3):**
  - **Objeto focal 3D:** **Barber Pole monocromático cromado** construído proceduralmente em `three` (`THREE.Group` inclinado em `z: -0.22 rad`, `x: 0.10 rad` reproduzindo a angulação icônica do `post-01-onde-fica.jpg`):
    1. **Núcleo espiral:** `CylinderGeometry(0.68, 0.68, 3.1, 48, 1, true)` com `CanvasTexture` procedural de faixas diagonais de alto contraste (`#050505`, `#FFFFFF`, `#71717A`) repetidas continuamente (`wrapS = wrapT = RepeatWrapping`), animando `texture.offset.y` e rotação suave em Y (`0.35 rad/s`).
    2. **Cilindro de vidro externo:** `CylinderGeometry(0.74, 0.74, 3.16, 48)` com `MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.05 })` criando reflexo especular de estúdio.
    3. **Cúpulas e anéis em cromo escovado:** `SphereGeometry` hemisféricas + `TorusGeometry` duplos superior e inferior em `MeshStandardMaterial({ color: 0xe4e4e7, metalness: 0.92, roughness: 0.16 })` iluminados por `PMREMGenerator` (`RoomEnvironment`) + 3 luzes direcionais/pontuais frias (`#FFFFFF`, `#D4D4D8`, rim light `#A1A1AA`) + `ACESFilmicToneMapping`.
    4. **Atmosfera de profundidade:** Nuvem sutil de `450` partículas metálicas prateadas em desktop (`120` no mobile) flutuando devagar (`AdditiveBlending`, tamanho `1.5–3px`, opacidade `0.18–0.45`) + plano de fundo shader/vinheta radial `--scrim-hero` (`#000000` nas bordas).
  - **Interatividade controlada:**
    - Desktop (`pointer: fine`): pointer tracking suavizado (`lerp: 0.06`) inclinando suavemente o grupo 3D (`±0.18 rad` em Y, `±0.08 rad` em X) e deslocando o rim light.
    - Scroll: enquanto o Hero está na viewport, o scroll acelera sutilmente o giro espiral e aplica parallax vertical controlado (`translateY ≤ 40px`).
  - **Guardas obrigatórios de performance e acessibilidade (`PLAYBOOK §4.4` + `Scrolltide §5.3`):**
    1. `renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))` (cap `dpr <= 2`; mobile cap `1.5` se necessário).
    2. `IntersectionObserver` pausa o `requestAnimationFrame` assim que o Hero sai da viewport (`isIntersecting === false`).
    3. Listener `visibilitychange` pausa o loop quando `document.hidden === true`.
    4. Cleanup completo no `useEffect` unmount (`geometry.dispose()`, `material.dispose()`, `texture.dispose()`, `renderer.dispose()`).
    5. **Fallback estático imediato (zero tela preta):** Se `prefers-reduced-motion: reduce` ou `glFail` (WebGL indisponível / falha de contexto), renderizar imediatamente arte estática de alta definição do Barber Pole P&B cromado sobre o mesmo gradiente radial de estúdio `#050505`.
- **Efeitos atmosféricos complementares (Camada C opt-in apenas na LP `/`):**
  - Grain fotográfico CSS/SVG inline (`opacity: 0.035`, `pointer-events: none`, estático sem loop pesado).
  - Liquid-glass (`blur(20px) saturate(140%)`) apenas no Header e CTA secundário.
  - Marca d'água cursiva `m` (`rgba(255,255,255,0.035)`) + texto outline hollow (`1px rgba(255,255,255,0.14)`).
- **Modo Conversão (`[data-mode="conversion"]` em `/agendar`, `/minha-conta`, `/painel`):** Zero WebGL/Three.js, `--glass-blur: none`, `--grain-opacity: 0`, `--shadow-chrome: none`, transições `≤ 150ms`.

---

## Guardrails

- **ZERO DOURADO / LATÃO / AMARELO / BEGE:** Proibido qualquer hex ou token quente/dourado/âmbar/bege em superfícies, acentos, bordas, sombras ou fundos. Apenas **Preto Puro, Grafite, Prata/Cromo e Branco Puro** (mais `#34D399` emerald e `#F87171` coral estritamente em status funcionais/desconto).
- **ZERO SETAS EM BOTÕES E CTAs:** Proibido `→`, `->`, `↗`, `ArrowRight`, `ArrowUpRight` ou ícones de seta em botões, CTAs ou links de ação em qualquer rota do site.
- **Anti-AI-Slop P0:** Zero indigo/violeta (`#6366F1`, `#4F46E5`, `#8B5CF6`, `#6C63FF`), zero gradiente roxo→azul, zero grid repetitivo de cards idênticos, zero pill de status decorativa, zero ilustração stock genérica.
- **Remoção garantida na LP:** Não renderizar a antiga dobra `"Serviços pensados no detalhe"` na Landing Page `/`. Não usar slider no Antes & Depois (apenas **2 fotos lado a lado**).
- **Hero Mobile Protection (`390×844`):** CTA primário visível acima da dobra; zero texto sobre rosto/olhos ou sobrepondo o Barber Pole 3D; `scrollWidth <= 390`; barra inferior fixa oculta enquanto o Hero estiver visível.
- **Zero `opacity: 0` preso:** 100% do conteúdo visível sem JS e sob `prefers-reduced-motion: reduce`; fallback estático imediato se WebGL falhar.
- **Integridade factual (`SPEC.md`):**
  - Dados reais exclusivos: 18 serviços, 3 pacotes (30 dias), promoção Seg–Qua `-R$ 5,00`, **Thiago** (`Dono · Barbeiro`, `ADMIN`), **Gustavo** (`Barbeiro`, `BARBER`), `Rua Fernão Dias, 308A — Centro, Perdões/MG` (Perto do CB Supermercados), `(35) 99881-0820`, horários reais, nota 5.0 e depoimentos reais (*Leonardo H. de Jesus* e *Lucas Dos Santos Silva*).
  - **Item sinalizado para confirmação do dono:** `"café cortesia"` (presente no `post-03-estrutura.jpg`) deve ficar claramente marcado na revisão/preview aguardando decisão final do dono se mantém ou remove.
  - **Transparência Antes & Depois:** Exibir rótulo `"Demonstração ilustrativa"` nas 2 fotos provisórias até chegarem fotos reais de clientes.
  - **Escopo negativo:** Zero botão/integração de WhatsApp no `/painel`; zero gateway de pagamento online.

---

## Tokens CSS — 4 camadas Open Design

> Arquivo compilado pronto para importação em Next.js / Tailwind v4: [`src/styles/tokens.css`](./src/styles/tokens.css). Todos os valores abaixo estão sincronizados 1:1 com `src/styles/tokens.css`.

```css
:root {
  /* ── A1 · Identity & Structure (P&B + Cromo) ── */
  --brand-black:              #000000; /* observed */
  --brand-void:               #050505; /* observed */
  --brand-bg:                 #050505; /* observed */
  --brand-surface:            #0C0C0E; /* inferred */
  --brand-surface-2:          #141417; /* inferred */
  --brand-surface-3:          #1E1E22; /* inferred */
  --brand-light-bg:           #F5F5F4; /* inferred */
  --brand-light-surface:      #FFFFFF; /* observed */
  --brand-ink:                #FFFFFF; /* observed */
  --brand-ink-soft:           #F4F4F5; /* observed */
  --brand-muted:              #A1A1AA; /* observed */
  --brand-subtle:             #8C8C96; /* inferred */
  --brand-ink-on-light:       #050505; /* observed */
  --brand-muted-on-light:     #52525B; /* observed */
  --brand-primary:            #FFFFFF; /* observed */
  --brand-primary-2:          #E4E4E7; /* inferred */
  --brand-primary-light:      #D4D4D8; /* inferred */
  --brand-chrome:             #D4D4D8; /* observed family */
  --brand-chrome-bright:      #F4F4F5; /* inferred */
  --brand-chrome-mid:         #A1A1AA; /* observed */
  --brand-chrome-dark:        #27272A; /* observed */
  --brand-line:               rgba(255, 255, 255, 0.12); /* observed */
  --brand-line-solid:         #27272A;                   /* observed */
  --brand-line-strong:        rgba(255, 255, 255, 0.24); /* observed */
  --brand-line-chrome:        rgba(228, 228, 231, 0.28); /* inferred */
  --brand-line-chrome-strong: rgba(255, 255, 255, 0.56); /* inferred */
  --brand-line-light:         rgba(5, 5, 5, 0.14);       /* inferred */
  --font-display-base: "Instrument Serif", Georgia, serif;
  --font-sans-base:    "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono-base:    "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace;
  --max: 1320px; --max-narrow: 720px; --lado: clamp(16px, 2.6vw, 48px); --sec: clamp(64px, 8vw, 128px);

  /* ── A2 · Motion Primitives ── */
  --ease-expo:   cubic-bezier(0.16, 1, 0.3, 1);
  --ease-quiet:  cubic-bezier(0.22, 1, 0.36, 1);
  --ease-ui:     cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-cubic:  cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --dur-instant: 120ms; --dur-fast: 180ms; --dur-med: 280ms; --dur-editorial: 720ms; --dur-slow: 850ms;
  --stagger-cards: 60ms; --stagger-steps: 90ms;

  /* ── B · Semantic Slots (consumo exclusivo dos componentes) ── */
  --bg: var(--brand-bg); --bg-deep: var(--brand-black);
  --surface: var(--brand-surface); --surface-elevated: var(--brand-surface-2); --surface-hover: var(--brand-surface-3);
  --text: var(--brand-ink); --text-soft: var(--brand-ink-soft); --text-muted: var(--brand-muted); --text-subtle: var(--brand-subtle);
  --accent: var(--brand-primary); --accent-hover: var(--brand-primary-2); --accent-light: var(--brand-primary-light); --accent-ink: var(--brand-ink-on-light);
  --border: var(--brand-line); --border-solid: var(--brand-line-solid); --border-strong: var(--brand-line-strong);
  --border-accent: var(--brand-line-chrome); --border-accent-strong: var(--brand-line-chrome-strong);
  --cta-bg: var(--accent); --cta-bg-hover: var(--accent-hover); --cta-fg: var(--accent-ink);
  --focus-ring: 0 0 0 3px color-mix(in srgb, var(--accent) 38%, transparent);
  --radius-card-base: 14px; --radius-ctl-base: 10px; --radius-pill-base: 9999px; --touch-min: 44px;

  /* ── C · Brand Extensions (opt-in na Landing Page `/`, desligado em `[data-mode="conversion"]`) ── */
  --glass-bg: rgba(5, 5, 5, 0.64); --glass-bg-nav: rgba(5, 5, 5, 0.74);
  --glass-border: rgba(255, 255, 255, 0.16); --glass-blur: blur(20px) saturate(140%);
  --shadow-card: 0 24px 56px -24px rgba(0, 0, 0, 0.90);
  --shadow-chrome: 0 14px 36px -14px rgba(255, 255, 255, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.28);
  --sheen-chrome: linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(212, 212, 216, 0.03) 42%, transparent 62%);
  --grain-opacity: 0.035;
}
```

---

## Plano de Dobras da Landing Page (`/`, Fold 0 → Fold 7 + Footer)

> **Atenção:** A dobra `"Serviços pensados no detalhe"` foi **removida integralmente** da Landing Page. Todos os CTAs abaixo são **100% livres de setas**.

| Fold | Papel | Fundo / Tom | Receita / Referência do Cofre | Conteúdo Real (`SPEC.md` + Posts) | CTA da Dobra (ZERO setas) |
|---|---|---|---|---|---|
| **0** | Header Flutuante | Liquid-glass `rgba(5,5,5,0.74)` + `blur(20px)` | Cápsula glass (`no-code-waitlist` + Hodiie Fold 0) | Logo circular `m` + `MINIMAL` · Links: `Profissionais`, `Espaço`, `Pacotes`, `Horários` · `Minha Conta` | `Agendar horário` (`/agendar`) |
| **1** | Hero 3D Cinematográfico | **Preto Puro `#000000` / `#050505`** + cena Three.js | Palco 3D interativo (`NOIR` + `motionsites-ai` + `Scrolltide §5.1/5.3` + `post-01`) | **Barber Pole 3D P&B cromado** interativo (mouse/scroll, fallback estático em reduced-motion) + H1 gigante `Corte preciso. Estética minimal.` + prova `★ 5.0 AppBarber · Seg–Qua -R$ 5` | Primário: `Agendar meu horário` (`/agendar`) · Secundário: `Ver pacotes` (`#pacotes`) |
| **2** | Profissionais em Destaque | Grafite `#0C0C0E` + hairlines `#27272A` | Split editorial assimétrico monumental (`Grotesk Zero` + `Aether`) | **Thiago** (`Dono · Barbeiro`) e **Gustavo** (`Barbeiro`) com retratos de estúdio em cor natural (`public/images/v2/thiago-studio-color.png` e `gustavo-studio-color.png`), foto inteira livre e informações abaixo, tipografia `Instrument Serif 400` grande, sem bios inventadas | `Agendar com Thiago` (`/agendar?barber=thiago`) · `Agendar com Gustavo` (`/agendar?barber=gustavo`) |
| **3** | Transformação (Antes & Depois) | **Ruptura Clara `#F5F5F4`** (`[data-surface="light"]`) | Galeria fotográfica editorial 2 colunas (**SEM slider**) | **Apenas 2 fotos lado a lado** em moldura branca hairline preta: `01 · Antes do corte` e `02 · Depois do corte`, com rótulo transparente `"Demonstração ilustrativa"` | `Quero agendar meu corte` (`/agendar`) |
| **4** | Espaço, Experiência & Avaliações 5.0 | Grafite `#0C0C0E` | Bento assimétrico `7/5` hairline `1px` + citações reais | Foto do espaço + estrutura totalmente climatizada, ambiente exclusivo de espera, Wi-Fi disponível *(+ `"café cortesia"` do `post-03` sinalizado para confirmação final do dono)* + nota **5.0** e depoimentos reais de *Leonardo H. de Jesus* e *Lucas Dos Santos Silva* | — (credibilidade e prova real) |
| **5** | Pacotes Mensais (30 dias) + Destaque Promo Seg–Qua | **Ruptura Clara `#F5F5F4`** (`[data-surface="light"]`) | Pricing 3 tiers com destaque central invertido `#050505` (`PLAYBOOK §3 Fold 7`) | 3 pacotes reais: `Pacote 4 Cortes` (R$ 100), **`4x Cortes e Barba` (R$ 150 — card preto destaque)**, `Pacote 4 Barbas` (R$ 70). Validade 30 dias, ativação presencial. Faixa preta compacta abaixo destacando a **Promoção Seg–Qua `-R$ 5,00`** ligada direto ao `/agendar` | `Quero este pacote` (`/agendar`) · `Agendar com desconto` (`/agendar`) |
| **6** | Localização, Horários & Mapa | Pitch `#050505` + **bloco branco `#FFFFFF` (`post-05`)** | Split `5/7` com tabela branca divisória preta `2px` fiel ao `post-05-horarios.jpg` | `Rua Fernão Dias, 308A — Centro, Perdões/MG` (Perto do CB Supermercados) · Seg–Sex `08:00 às 20:00` · Sáb `08:00 às 18:00` · Dom `Fechado` · Destaque `Seg–Qua -R$ 5,00` · Tel `(35) 99881-0820` · Pagamento presencial (Dinheiro, Pix, Débito, Crédito) · Mapa `-21.09706497, -45.09000778` | `Abrir no Google Maps` (link externo Maps) |
| **7** | FAQ & CTA Final Contrastado + Footer | Grafite `#0C0C0E` (FAQ) → Painel Cromo `@property` (CTA) → **Footer Preto Puro `#000000`** | FAQ sticky `4/8` (`naocodei a12`) + CTA `.cta-conic-chrome` + Footer contrastado | Objeções reais (pagamento presencial, pacotes 30 dias, promoção Seg–Qua, remarcação em `/minha-conta`) · CTA Final `Escolha seu horário e garanta sua cadeira.` · Footer com logo `m`, links (`/agendar`, `/minha-conta`, `/painel`), endereço, `(35) 99881-0820`, `@minimalbarbearia` e wordmark `MINIMAL` | `Reservar meu horário agora` (`/agendar`) |

**Mobile `390×844` (regra de ouro):** Ordem no Hero = Header `56px` → Eyebrow → H1 (`40px`) → Subcopy curta → CTA Primário `width: 100%` (`Agendar meu horário`, **acima da dobra**, sem seta) → Prova `★ 5.0` → Palco Barber Pole 3D compacto (`240–280px`). Barra fixa inferior (`Agendar horário`, sem seta) só aparece após o Hero sair da viewport.

---

## Decisão Final do Dono (2026-11-28) · Landing Branco Galeria + Agendamento Obsidiana

- **Landing Page (`/`, `preview-v2-landing.html`):** Hero **Branco Galeria** (fundo claro com o objeto cromado 3D inclinado e centralizado no celular), dobra **Transformação (Antes & Depois) em palco escuro arredondado**, e **cards/botões arredondados** em toda a página (pílulas `999px` nos CTAs, cards com raio generoso). A LP não é editada por esta atualização; fica registrada como contrato.
- **Agendamento (`/agendar`, `preview-v2-agendar.html`):** **Tema Escuro Obsidiana** de alto padrão, com os **18 medalhões editoriais claros** contrastando no preto — mesma lógica da referência do dono (`C:/Users/j7/.overclock-app/dropped/1795886861222-image.png`: medalhões circulares claros sobre fundo preto).

## Novo Fluxo /agendar · catálogo e janelas (Obsidiana + medalhões claros)

Um serviço por reserva, sem checkboxes, sem agenda no fim da página e sem barra inferior: tudo acontece em janelas instantâneas ao tocar no serviço. Sem qualquer menção a teste, prévia, demonstração ou ilustrativa na interface, no comprovante ou no `.ics`.

Referências consultadas: referências visuais.txt, medalhões claros sobre preto enviados pelo dono, NOIR (hierarquia editorial sem ouro), Hodiie (hairlines e contraste arquitetônico). Catálogo 32/68: título editorial à esquerda, cards por categoria à direita; no celular, leitura vertical compacta.

- **A1 · Cores:** fundo `#060608`; superfícies `#0E0E12` (cards, janelas) e `#15151A` (controles, resumo); hairline `rgba(255,255,255,0.09)` (forte `0.18` no hover/realce); texto `#FFFFFF`; secundário `#A1A1AA`; placeholder `#71717A`; cromo `#D4D4D8` no itálico do título. Ativos (filtro, dia selecionado na faixa e no calendário, CTA principal): `#FFFFFF` com texto `#060608` (contraste 20,2:1). Desconto: verde esmeralda `#4ADE80` sobre `rgba(74,222,128,0.12)` com borda `rgba(74,222,128,0.24)`, em pílula — no cabeçalho da janela, na linha da data e na confirmação; no catálogo o percentual aparece em `#4ADE80`. Nunca dentro dos horários.
- **A2 · Geometria arredondada:** cards de serviço `18px`; janelas `26px` desktop / `24px` mobile; CTAs, filtros, Voltar ao início, Minha Conta, abas e ações secundárias em pílula `999px`; busca `14px`; horários `14px`; dias da faixa e do calendário `14px`; resumo e cards de profissional `18px`; fechar em círculo.
- **A3 · Motion:** entrada de janela 150ms `cubic-bezier(.16,1,.3,1)` (opacidade + 8px); medalhão sobe 2px no hover/foco em 180ms. Estados de hover só em `@media (hover:hover)` (sem hover "grudado" no toque). `prefers-reduced-motion` remove animações.
- **B · Tokens:** `--bg`, `--surface`, `--raised`, `--text`, `--muted`, `--line`, `--line-strong`, `--chrome`, `--cta`, `--cta-hover`, `--ink`, `--promo`, `--promo-bg`, `--promo-line`, `--r-card`, `--r-modal`, `--r-pill`, `--r-ctl`, `--ease`, `--display`, `--ui`, `--mono`.
- **C · Profundidade:** `--backdrop rgba(0,0,0,.68)` + `blur(10px)`; sombra das janelas `0 40px 120px rgba(0,0,0,.62)`; cabeçalho da janela fixo com vidro escuro `rgba(14,14,18,.94)` + `blur(12px)`.
- **Tipografia:** Instrument Serif 400 normal/itálico nos títulos (branco), Inter 400–700 na UI, JetBrains Mono 500/600 em preços, minutos e horários.
- **Cabeçalho:** pílula `Voltar ao início` (`./preview-v2-landing.html`) · logo oficial `m` (`./public/images/logo-minimal.png`, círculo nítido 40px/34px) + `MINIMAL` · pílula `Minha Conta`.
- **18 ilustrações editoriais autorais** intactas (SVG multicamada, viewBox 64, `data-icon-id` = id do serviço; preenchimento `#0B0B0D`, brilhos `#FFFFFF`, sombras `#D8D9DE`/`#9CA3AF`) em **medalhões circulares claros 52×52px** (`linear-gradient(160deg,#F8F8F6,#ECECE8)`, aro `rgba(255,255,255,.22)`, sombra `0 8px 20px rgba(0,0,0,.45)`).
- **Mobile primeiro:** em `375×667` e `390×844` pelo menos 3 serviços completos aparecem sem rolar (cards compactos de 74px); filtros em 1 linha horizontal rolável; todos os alvos de toque ≥ 44px; zero overflow horizontal.
- URL `?barber=` / `?barbeiro=` preseleciona Thiago ou Gustavo silenciosamente na janela (sem faixa "Agendando com … Trocar").
- Janela 1: serviço/preço fixos, fotos coloridas (`thiago-studio-color.png` com camiseta preta, `gustavo-studio-color.png`, `filter: none`). Thiago e Gustavo aparecem apenas como **Barbeiro**. 7 dias, subjanela mensal, horários Manhã e Tarde & Noite limpos. Duração integral e bloqueios por profissional preservados. Seg–Sex 08h–20h, Sáb 08h–18h, Dom fechado. Qualquer disponível atribui profissional livre.
- Janela 2: horário abre confirmação diretamente; Voltar mantém escolhas. Resumo, "Sem cobrança online — pagamento presencial na barbearia.", e-mail/cadastro com validação de campos; Continuar com Google conclui a confirmação.
- Janela 3: selo verde · "Horário reservado" · Reserva Confirmada · "Aguardamos você na Minimal Barbearia." com serviço, duração, profissional, data, horário e valor (nome com iniciais maiúsculas). Download `.ics` com resumo `Minimal Barbearia — <serviço>`, America/Sao_Paulo, UID, DTSTAMP. Minha Conta confirma o acesso e lista os horários da sessão.
- Rodapé: `Minimal Barbearia · Perdões, MG · Pagamento presencial`.
- Desconto calculado `Math.round(((priceCents-promoCents)/priceCents)*100)`: Corte 35/30 (-14%), Corte e Barba 55/50 (-9%), Corte, Barba e Sobrancelha 60/55 (-8%), Corte e Sobrancelha 43/38 (-12%), Barba 25/20 (-20%). Apenas Seg–Qua; preço cheio e nenhuma tag nos outros dias. Nunca economia absoluta com sinal monetário.
- Dialog nativo com aria-modal, foco contido/restaurado, Escape fecha apenas janela superior, fundo bloqueado inclusive na subjanela. Sem JS: aviso visível e telefone real.

---

## Rotas Operacionais (`/minha-conta` e `/painel`)

Mantêm `data-mode="conversion"` e a nova paleta 100% P&B + Cromo (zero dourado, zero setas):

- **`/minha-conta` (Área do Cliente):** Abas `Próximos`, `Meus Pacotes`, `Histórico`; card de pacote ativo com barra de progresso branca/cromo (`3 de 4 disponíveis`), validade exata em `America/Sao_Paulo`, botões `Remarcar` (outline branco) e `Cancelar` (ghost `--status-danger`) com diálogo de confirmação.
- **`/painel` (Barbeiros & Admin — RBAC Estrito):**
  - **`BARBER` (Gustavo + aba "Minha Agenda" do Thiago):** Linha do tempo vertical mobile-first com próximo cliente em card destacado (`border-left: 3px solid #FFFFFF`), status 1-toque (`Confirmado`, `Em Atendimento`, `Concluído`, `Faltou`, `Cancelado`), abas `Agenda`, `Meus Horários` (escala semanal + horários extras + travas), `+ Encaixe`. **Zero botão de WhatsApp.**
  - **`ADMIN` (Thiago):** Adiciona `Agenda Geral`, `Serviços`, `Promoções`, `Pacotes & Créditos`, `Equipe & Regras` em listas hairline `1px` `#27272A` com KPIs tabulares em `JetBrains Mono`.

---

## Registro de Evidência

| Decisão | Valor | Origem | Fonte no Cofre / Workspace |
|---|---|---|---|
| Paleta monocromática P&B + Cromo | `#000000`, `#050505`, `#0C0C0E`, `#141417`, `#FFFFFF`, `#F4F4F5`, `#D4D4D8`, `#A1A1AA`, `#27272A` | `observed` | `assets-originais/logo.jpg` · `post-01..06` · `02-aura-build/extracted/design-systems/aether-the-new-frontier.DESIGN.md` · `aether-architects.DESIGN.md` |
| Barber Pole 3D P&B cromado | Espiral `#000000`/`#FFFFFF`/`#71717A` + cúpulas cromo | `observed` | `assets-originais/referencias-posts/post-01-onde-fica.jpg` |
| Palco WebGL Three.js + fallback `glFail` | Three.js r160+, ACES tone mapping, `dpr <= 2`, pausa em `document.hidden`/IO, fallback estático | `observed` | `01-asimov-ds/systems/noir-luxury-fragrance-design-system.md` §5 · `03-motion-cta-prompts-code/motionsites-ai.md` §5 · `scrolltide-prompts.md` §4.3 (`Mercury`) & §5.3 |
| Ruptura tonal clara & bloco horários | `#F5F5F4` / `#FFFFFF` / `#050505` + divisória preta `2px` | `observed` + `inferred` | `assets-originais/referencias-posts/post-05-horarios.jpg` (`observed`) + `aether-the-new-frontier` (`#F4F4F4`) |
| Hairlines & brutalismo monocromático | `1px solid #27272A` / `rgba(255,255,255,0.12)` + grain `0.035` | `observed` | `01-asimov-ds/systems/grotesk-zero-45-design-system.md` · `scrolltide-prompts.md` §5.5 · `ref-hodiie-odontologia.md` |
| Tipografia Display + Body + Mono | `Instrument Serif` `400 normal/italic` `-0.02em` · `Inter` · `JetBrains Mono` | `observed` + `inferred` | `post-01..06` (display largo geométrico `observed`) + `aether-the-new-frontier` (`Inter`, `JetBrains Mono` `observed`) |
| Curvas & receitas de Motion | `cubic-bezier(0.16,1,0.3,1)` · `(0.22,1,0.36,1)` · `j04/j12/j14/a02/a05/a10/a12/a17/a30` | `observed` | `03-motion-cta-prompts-code/naocodei-free-code.md` · `motionsites-ai.md` §5–6 · `scrolltide-prompts.md` §5.1 · `cta-recipes.css` |
| CTAs P&B/Cromo sem setas | `.cta-shimmer`, `.cta-conic`, `.cta-magnetic`, `.cta-kinetic`, `.cta-glass`, `.cta-editorial` | `observed` + `inferred` | `03-motion-cta-prompts-code/cta-recipes.css` (adaptado 100% P&B/cromo e zero setas conforme diretriz do dono) |
| UX unificada de `/agendar` | Avatares profissionais + faixa 7 dias + calendário completo + grade Manhã / Tarde & Noite | `observed` | `C:\Users\j7\.overclock-app\dropped\1795841519182-image.png` (AppBarber) traduzido para P&B + Cromo |
| `/agendar` Branco Galeria + 18 ilustrações | `#F9F9F7` / `#FFFFFF` / `#080808`; medalhões 52px, preenchimento `#0B0B0D`, brilhos `#FFFFFF`, sombras `#D8D9DE`/`#9CA3AF`; Thiago e Gustavo como Barbeiro | `observed` + `inferred` | `preview-v2-landing.html` (bloco Branco Galeria) · `C:\Users\j7\.overclock-app\dropped\1795886861222-image.png` (medalhões do dono) |
| `/agendar` Obsidiana (decisão final do dono) | `#060608` / `#0E0E12` / `#15151A` / `rgba(255,255,255,.09)` / `#FFFFFF` / `#A1A1AA`; ativos `#FFFFFF` sobre `#060608` (20,2:1); desconto `#4ADE80`; raios 18/26/24/14/999px; medalhões claros `#F8F8F6`→`#ECECE8` 52px | `observed` + `inferred` | `C:/Users/j7/.overclock-app/dropped/1795886861222-image.png` (medalhões claros sobre preto) · Playwright 375×667, 390×844, 1440×900 |
| Contraste WCAG 2.1 | `6.12:1` a `21.00:1` (AA+ / AAA) em todos os pares | `observed` | Cálculo exato de luminância relativa executado via Node sobre todos os tokens de `src/styles/tokens.css` |

**Assinatura:** `fe-art-director` (Antigravity) em `2026-11-28` · pronto para os Previews das Etapas 2 e 3.
