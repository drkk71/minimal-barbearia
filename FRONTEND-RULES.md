# FRONTEND-RULES.md — Regras permanentes de frontend

Vale para toda tarefa de site, landing page, dobra, UI ou design system neste workspace. Detalhes e valores medidos: [`frontend-mastery/PLAYBOOK-FRONTEND-ELITE.md`](./frontend-mastery/PLAYBOOK-FRONTEND-ELITE.md).

## 1. Antes de codar
- [ ] Ler [`frontend-mastery/README.md`](./frontend-mastery/README.md) §0 (consulta em 30 s).
- [ ] Escolher o DS pela matriz nicho × DS (PLAYBOOK §1.2): 1 polo BR (Hodiie / Dra. Laura / nenhum) + 1 DS Asimov + 1 `DESIGN.md` Aura. Abrir as fichas completas.
- [ ] Criar `DESIGN.md` na raiz do projeto a partir de [`frontend-mastery/DESIGN-MD-TEMPLATE.md`](./frontend-mastery/DESIGN-MD-TEMPLATE.md), sem campo vazio, com tokens em 4 camadas (A1, A2, B, C).
- [ ] Planejar as dobras (Fold 0 → Footer) com receitas do PLAYBOOK §3 e uma ação única.

## 2. Ao codar
- Componentes usam só tokens da camada B do `DESIGN.md`. Nenhum hex solto.
- Especificar sempre com medidas: `px/clamp`, `hex`, `cubic-bezier`, `ms`. Adjetivo vago não é especificação.
- Grid assimétrico ou hairline 1px; nunca grid de cards soltos idênticos.
- Rupturas tonais: no máximo 2 dobras seguidas no mesmo fundo; footer contrasta.
- Motion: o mais leve que resolve (CSS → WAAPI → Lenis/GSAP → WebGL); só `transform`/`opacity` em loops; `prefers-reduced-motion` obrigatório; nada preso em `opacity: 0`.
- CTAs: arquétipos de `frontend-mastery/03-motion-cta-prompts-code/cta-recipes.css`; estados `:hover`, `:active`, `:focus-visible`, `:disabled`; copy específica em 1ª pessoa.
- Copy real em pt-BR. Proibido lorem ipsum, "Clique aqui", "Saiba mais", "Enviar".

## 3. Proibido (AI Slop P0)
- Indigo/violeta genérico (`#6366F1`, `#4F46E5`, `#8B5CF6`, `#6c63ff`…) e glow/gradiente roxo→azul sem função.
- Pill de status aleatória, eyebrow superdimensionado, badge sem significado.
- Ilustração/foto genérica que caberia em qualquer marca.
- Texto ou badge sobre rosto/olhos no Hero mobile; CTA escondido no mobile; overflow horizontal.

## 4. Antes de entregar
- [ ] Gate Anti-AI-Slop do PLAYBOOK §7: zero P0 e zero P1 abertos.
- [ ] Evidência: screenshots `1440×900` e `390×844`, `scrollWidth` do mobile, teste sem JS e com reduced motion, console limpo, contraste AA.
- [ ] Teste de 5 segundos no Hero: o que é, para quem, o que fazer agora.

## 5. Proteções
- `frontend-mastery/01-*` a `04-*`: somente leitura.
- Números e valores citados precisam existir no cofre; marcar `observed` ou `inferred`.
- Nada de contornar login/paywall (`[REQUER LOGIN/PLANO]`).
