# SPEC.md — Minimal Barbearia (Sistema Completo + Landing Page Premium)

> **Fonte única da verdade do projeto.** Todos os agentes, builders e o agente validador do Overclock devem seguir esta especificação à risca. Em caso de conflito entre padrões genéricos e esta `SPEC.md`, **esta `SPEC.md` sempre vence**.

---

## 1. Dados Reais da Barbearia (AppBarber + Instagram)

* **Nome:** Minimal Barbearia
* **Instagram:** `@minimalbarbearia`
* **Endereço:** Rua Fernão Dias, 308A — Centro, Perdões/MG — CEP 37260-000 *(perto do CB Supermercados)*
* **Coordenadas (Google Maps):** `-21.09706497, -45.09000778`
* **Telefone institucional (exibição):** `(35) 99881-0820`
* **Horário de Funcionamento Padrão (Fuso: `America/Sao_Paulo`):**
  * **Segunda a Sexta:** `08:00` às `20:00`
  * **Sábado:** `08:00` às `18:00`
  * **Domingo:** Fechado *(exceto quando um barbeiro liberar horário extra no painel)*
* **Comodidades / Diferenciais Reais:**
  * Estrutura totalmente climatizada
  * Café cortesia
  * Wi-Fi disponível
  * Ambiente exclusivo de espera
* **Pagamentos (100% presencial nesta versão):**
  * Dinheiro, Pix, Cartão de Débito (Visa, Master), Cartão de Crédito (Visa, Master, Elo e outros)
  * ❌ **Sem gateway de pagamento online** por agora
* **Prova Social Real (AppBarber — Nota 5.0):**
  * Nota média **5.0** em avaliações reais
  * *"QUALIDADE E EXCELÊNCIA!"* — Leonardo H. de Jesus
  * *"melhor da cidade, muito diferenciado!"* — Lucas Dos Santos Silva
  * *(Nunca inventar métricas falsas, prêmios fictícios ou depoimentos falsos.)*

### 1.1 Profissionais & Hierarquia Real (RBAC)
1. **Thiago** *(Thiago Fernandes)* — **Dono e Administrador (`role: ADMIN`)** + possui `BarberProfile` ativo (atende clientes normalmente na sua agenda e possui controle administrativo total da barbearia).
2. **Gustavo** — **Barbeiro contratado / funcionário (`role: BARBER`)** + possui `BarberProfile` ativo (gerencia sua própria agenda e horários, sem acesso às configurações globais/administrativas).

*(O Admin pode cadastrar novos barbeiros contratados futuramente direto pelo `/painel`.)*

### 1.2 Catálogo Real de Serviços (18 Serviços — Seed Inicial)

| Serviço | Preço (R$) | `priceCents` | Duração (min) | Categoria |
| :--- | :---: | :---: | :---: | :--- |
| Corte | R$ 35,00 | `3500` | `30` | Cabelo |
| Corte (1 pente geral) | R$ 20,00 | `2000` | `30` | Cabelo |
| Corte Infantil | R$ 35,00 | `3500` | `30` | Cabelo |
| Pezinho | R$ 15,00 | `1500` | `15` | Acabamento |
| Barba | R$ 25,00 | `2500` | `30` | Barba |
| Barboterapia | R$ 30,00 | `3000` | `30` | Barba |
| Pezinho e Barba | R$ 40,00 | `4000` | `45` | Combos |
| Corte e Barba | R$ 55,00 | `5500` | `60` | Combos |
| Corte e Barboterapia | R$ 60,00 | `6000` | `60` | Combos |
| Corte e Sobrancelha | R$ 43,00 | `4300` | `30` | Combos |
| Corte, Barba e Sobrancelha | R$ 60,00 | `6000` | `60` | Combos |
| Corte, Barboterapia e Sobrancelha | R$ 60,00 | `6000` | `75` | Combos |
| Camuflagem | R$ 25,00 | `2500` | `15` | Estética |
| Hidratação | R$ 15,00 | `1500` | `15` | Estética |
| Limpeza facial | R$ 25,00 | `2500` | `30` | Estética |
| Depilação no Nariz | R$ 15,00 | `1500` | `15` | Estética |
| Depilação na Orelha | R$ 15,00 | `1500` | `15` | Estética |
| Depilação Nariz e Orelha | R$ 25,00 | `2500` | `15` | Estética |

### 1.3 Pacotes Promocionais Reais (3 Pacotes — Controle Completo pelo Admin)
* **4x Cortes e Barba** — **R$ 150,00** *(validade 30 dias; 4 cortes e barbas pelo valor de 3 — de R$ 55,00 por R$ 37,50 cada)*
* **Pacote 4 Cortes** — **R$ 100,00** *(validade 30 dias; 4 cortes — de R$ 35,00 por R$ 25,00 cada)*
* **Pacote 4 Barbas** — **R$ 70,00** *(validade 30 dias; 4 barbas pelo valor de 3 — de R$ 25,00 por R$ 17,50 cada)*

* **Regras de negócio dos Pacotes:**
  * Exibidos na Landing Page e em `/minha-conta`.
  * Compra presencial na barbearia → **Admin (Thiago)** ativa o pacote para o cliente no `/painel` (`ClientPackage`), com expiração automática em 30 dias.
  * Controle de saldo de créditos (`4 → 3 → 2 → 1 → 0`) com log auditável (`PackageUsageLog`), impedindo uso se expirado ou zerado, e exibindo saldo + validade para o cliente em `/minha-conta`.

---

## 2. Sistema de Frontend, Design System & Tratamento de Fotos com IA

### 2.1 Protocolo Obrigatório de Frontend (`oc-frontend-vault`)
* **ANTES de escrever qualquer código de interface**, o ajudante de frontend DEVE consultar o **cofre permanente de frontend** (`oc-frontend-vault`, localizado em `C:\Users\j7\Overclock\minimal\frontend-mastery\`), combinado com `oc-design-dna`, `oc-site-premium`, `anti-ai-slop-sections` e `oc-showcase`.
* **Passos obrigatórios do sistema de frontend:**
  1. Selecionar o DS base adequado na matriz dos **39 DS Asimov**, adaptado 100% à identidade real da **Minimal Barbearia** (preto profundo `#050505`/`#0A0A0A`, superfícies grafite `#121212`/`#18181B`, branco puro `#FFFFFF`, tipografia geométrica larga de alto contraste e acento cirúrgico metálico/latão inspirado na lâmina JRL dos posts).
  2. Gerar **`DESIGN.md`** no padrão Aura de 3 camadas (YAML de tokens semânticos + prosa prescritiva completa + referência HTML renderizável) antes de implementar páginas.
  3. Compor a Landing Page dobra por dobra seguindo blueprints validados (promessa → prova → serviços/pacotes/promoções → profissionais → antes & depois → experiência/espaço → localização/horários → CTA final), alternando ritmo, densidade e tonalidade — **zero template genérico de IA**.
  4. Aplicar motion e CTAs reais das receitas do cofre (`prefers-reduced-motion` obrigatório, conteúdo visível sem animação, proteção do Hero mobile `390x844` sem texto sobre rosto/olhos nem CTA coberto).
* **Separação de performance:**
  * **`/` (Landing Page):** Visual de estúdio, animações fluidas, slider interativo de *Antes & Depois* (touch-friendly) e acabamento editorial.
  * **`/agendar`, `/minha-conta`, `/painel`:** Mesmos tokens visuais da Minimal, porém **ultra leves, instantâneos no celular 4G e 100% focados em conversão e toque**, sem efeitos pesados que atrapalhem a agilidade.

### 2.2 Melhoria & Edição de Fotos com IA (Permitido e Incentivado)
* As imagens fornecidas em `assets-originais/` (logo oficial da Minimal e fotos reais de **Thiago** e **Gustavo**, além de eventuais prints de referência) **podem e devem ser melhoradas/editadas com IA** (`overclock_media_generate` / `oc-image-assets`) para integração perfeita no visual dark minimal do site:
  * **Retratos de Thiago e Gustavo:** aprimorar iluminação editorial *low-key*, harmonização de fundo escuro obsidian/grafite, nitidez e enquadramento consistente **preservando 100% a fisionomia real dos barbeiros**.
  * **Logo oficial:** limpar/adaptar versões em alta resolução (transparente/vetorial ou PNG nítido) e gerar ícones do PWA (`192x192`, `512x512`, `apple-touch-icon`).
  * **Assets complementares (Hero, Espaço, Antes & Depois):** pode gerar peças fotográficas escuras coerentes com o *style-lock* da Minimal para compor a vitrine onde não houver foto original disponível — **documentando claramente no `RELATORIO_ENTREGA.md`** quais imagens são originais tratadas e quais são geradas para eventual substituição futura por fotos reais.

---

## 3. Stack Tecnológica, Autenticação & PWA

* **Framework:** Next.js (App Router) + TypeScript strict
* **Estilização:** Tailwind CSS v4 + tokens do `DESIGN.md`
* **Banco de Dados:** PostgreSQL + **Prisma ORM**
  * *(Para rodar e validar a prévia localmente de forma 100% autônoma, usar PostgreSQL local/Docker se disponível ou instância PostgreSQL configurável via `DATABASE_URL`, deixando `.env.example` pronto para Supabase/Neon em produção.)*
* **Autenticação (`Auth.js` / NextAuth v5):**
  * **E-mail + Senha** (hash seguro `bcryptjs`/`argon2`, validação Zod)
  * **Login com Google (OAuth 2.0)** — 1 clique no celular! *(Implementação completa pronta para receber `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `.env`; enquanto as chaves não estiverem definidas no ambiente local, o fluxo de E-mail/Senha funciona 100% e o botão Google exibe estado/aviso elegante sem quebrar a aplicação.)*
  * Cookies `HttpOnly` + **RBAC estrito no servidor** (`CLIENT` | `BARBER` | `ADMIN`).
* **PWA Completo (Android e iOS):**
  * `manifest.webmanifest`, ícones gerados a partir da logo da Minimal, metadados Apple (`apple-mobile-web-app-capable`, `status-bar-style`), `theme-color: #050505`, instalável na tela inicial tanto para `/agendar` quanto para `/painel`.
* **Escopo Negativo Explícito (NÃO incluir agora):**
  * ❌ Sem botão ou integração de WhatsApp no painel do barbeiro
  * ❌ Sem gateway de pagamento online

---

## 4. Motor de Agendamento "Zero Erros" (Prioridade Máxima)

> **Regra de ouro:** Conflito de horário é proibido. Toda validação crítica roda no **servidor + PostgreSQL**, nunca apenas no navegador.

1. **Anti Double-Booking (Concorrência Atômica):**
   * Toda criação e remarcação executa dentro de uma **transação PostgreSQL isolada com lock** (`SELECT ... FOR UPDATE` por barbeiro/data ou *Exclusion Constraint* `btree_gist` no intervalo `[startAt, endAt)` para status `CONFIRMED` e `IN_PROGRESS`).
   * Duas requisições simultâneas no mesmo horário resultam matematicamente em **1 sucesso + 1 rejeição segura (`SLOT_UNAVAILABLE`)** com atualização imediata da grade.
2. **Duração Real & Grade:**
   * Grade de horários de início padrão: **30 em 30 min** (`ShopSettings.slotIntervalMinutes = 30`, editável pelo Admin), com bloqueio exato pela duração total somada (`15`, `30`, `45`, `60`, `75` min...). Só oferece horários onde o bloco contínuo inteiro `[startAt, endAt)` cabe livre sem sobrepor agendamentos, almoço, bloqueios ou fechamento.
3. **Antecedência Configurável:**
   * `minBookingLeadMinutes = 0` e `minCancelLeadMinutes = 0` por padrão (nunca permite agendar no passado; editável pelo Admin no futuro).
4. **Fuso Horário Unificado:**
   * Armazenamento em **UTC** no banco; cálculos e exibição sempre em **`America/Sao_Paulo`**.
5. **Disponibilidade Dinâmica do Barbeiro:**
   * Fórmula exata: `(WorkingHours do dia ∪ ExtraAvailability da data) − (Almoço ∪ TimeBlock da data ∪ Appointments ativos)`.
   * Opção **"Qualquer disponível"** no `/agendar` exibe a união dos horários livres e aloca atomicamente a um barbeiro disponível na transação.

---

## 5. Mapa de Rotas & Funcionalidades

### A. `/` — Landing Page Premium
* **Hero:** Logo + proposta da Minimal + CTA imediato para `/agendar`.
* **Serviços, Promoções Ativas & Pacotes:** Dados reais vindos do banco PostgreSQL (serviços, promoções ativas com badge/desconto e os 3 pacotes promocionais).
* **Profissionais:** Cards de **Thiago** e **Gustavo** (com retratos tratados) + link direto `/agendar?barber=<slug>`.
* **Galeria Antes & Depois:** Slider comparativo interativo touch-friendly.
* **Espaço & Avaliações:** Diferenciais reais (climatizado, café cortesia, Wi-Fi) + avaliações 5.0 reais.
* **Localização & Horários:** Rua Fernão Dias, 308A — Perdões/MG (Perto do CB Supermercados), botão Google Maps e horários reais.
* **CTA Fixo Mobile:** Barra inferior discreta para agendamento rápido (respeitando Hero Mobile Protection).

### B. `/agendar` — Fluxo de Agendamento Mobile-First (Zero Atrito)
* **Sem barreira de login antes de escolher!**
* **Passo 1:** Escolher 1 ou mais serviços (busca, categorias, promoções aplicadas automaticamente, resumo fixo no rodapé com duração + valor).
* **Passo 2:** Escolher barbeiro (**Thiago**, **Gustavo** ou **Qualquer disponível**).
* **Passo 3:** Escolher data e horário disponível em tempo real.
* **Passo 4:** Confirmação & Login:
  * Logado → **1 toque em "Confirmar Agendamento"** (opção de usar crédito de pacote ativo se elegível).
  * Não logado → **Continuar com Google** ou **Entrar / Criar conta com E-mail + Senha + Nome + Telefone** preservando integralmente o agendamento escolhido durante o login/OAuth.
* **Tela de Sucesso:** Resumo completo + botão **"Adicionar à Agenda (.ics)"** + acesso a `/minha-conta`.

### C. `/minha-conta` — Área do Cliente
* Login via **Google** ou **E-mail + Senha**.
* **Próximos Agendamentos**, **Histórico** e **Meus Pacotes Ativos** (saldo de créditos + validade).
* **Cancelar** ou **Remarcar** com transação segura.

### D. `/painel` — Painel dos Barbeiros & Admin (RBAC Estrito)
* **Barbeiro (`BARBER` — Gustavo, e aba "Minha Agenda" do Thiago):**
  * Agenda do dia em linha do tempo (mobile-first, próximo cliente em destaque).
  * Mudança de status em 1 toque: `Confirmado` → `Em Atendimento` → `Concluído` / `Não Compareceu` / `Cancelado`.
  * **Gestão Total dos Próprios Horários:** editar escala semanal (`WorkingHours`), **adicionar horários extras (`ExtraAvailability`)** em qualquer data e **travar/bloquear horários ou dia inteiro (`TimeBlock`)** refletindo imediatamente no `/agendar`.
  * **Encaixe Manual (Balcão):** criar agendamento rápido para cliente presencial.
  * *(RBAC rigoroso: `BARBER` é bloqueado no servidor se tentar editar serviços, preços, promoções, pacotes ou horários de outro barbeiro.)*
* **Admin (`ADMIN` — Thiago, Dono da Minimal):**
  * Tudo do barbeiro + **agenda unificada de todos os barbeiros**.
  * **CRUD de Serviços:** criar, editar, reordenar, ativar/desativar, alterar preços e durações.
  * **CRUD de Promoções (`Promotion`):** preço promocional ou %, vigência `startsAt`/`endsAt`, destaque na Landing Page e aplicação automática no `/agendar`.
  * **Gestão de Pacotes & Créditos (`Package` + `ClientPackage` + `PackageUsageLog`):** editar pacotes, ativar pacote presencial para cliente, abater/estornar créditos com histórico.
  * **Gestão de Equipe & Configurações:** cadastrar novos barbeiros contratados, gerenciar escalas e `ShopSettings`, além de resumo operacional (atendimentos, faltas, pacotes ativos, faturamento presencial estimado).

---

## 6. Modelagem de Banco de Dados (Prisma / PostgreSQL)

* `User`, `Account`, `Session`, `VerificationToken` (Auth.js + `phone`, `passwordHash`, `role: CLIENT | BARBER | ADMIN`)
* `BarberProfile` (`userId`, `displayName`, `slug`, `bio`, `avatarUrl`, `isActive`, `sortOrder`)
* `WorkingHours` (`barberId`, `dayOfWeek`, `startTime`, `endTime`, `breakStart`, `breakEnd`, `isDayOff`)
* `ExtraAvailability` (`barberId`, `date`, `startTime`, `endTime`, `reason`)
* `TimeBlock` (`barberId`, `startAt`, `endAt`, `reason`)
* `Service` (`name`, `category`, `description`, `durationMinutes`, `priceCents`, `isActive`, `sortOrder`)
* `Promotion` (`title`, `description`, `serviceId`, `discountType: FIXED_PRICE | PERCENT`, `discountValue`, `startsAt`, `endsAt`, `isActive`, `showOnLanding`)
* `Package` (`name`, `description`, `priceCents`, `validityDays`, `totalCredits`, `serviceId`, `isActive`)
* `ClientPackage` (`clientId`, `packageId`, `remainingCredits`, `totalCredits`, `purchasedAt`, `expiresAt`, `status`, `activatedByAdminId`, `notes`)
* `PackageUsageLog` (`clientPackageId`, `appointmentId`, `delta`, `reason`, `actorUserId`, `createdAt`)
* `Appointment` (`clientId`, `guestName`, `guestPhone`, `barberId`, `clientPackageId`, `startAt`, `endAt`, `totalDurationMinutes`, `totalPriceCents`, `status`, `notes`, `createdBy`)
* `AppointmentService` (`appointmentId`, `serviceId`, `serviceNameSnapshot`, `priceCentsSnapshot`, `durationMinutesSnapshot`)
* `ShopSettings` (`slotIntervalMinutes: 30`, `minBookingLeadMinutes: 0`, `minCancelLeadMinutes: 0`, `timezone: "America/Sao_Paulo"`)

---

## 7. Agente Validador Dedicado (`qa-gatekeeper-minimal`) & Critério de "Pronto"

> **Nenhuma etapa ou funcionalidade pode ser marcada como feita sem aprovação formal do agente validador dedicado.**

* Antes da Fase 1, o Clock cria um agente exclusivo (`qa-gatekeeper-minimal`) cuja **única responsabilidade** é auditar, testar, reprovar se houver qualquer falha e só aprovar com evidência real (`oc-conveyor` + `oc-stamp` + `oc-browser` + `anti-ai-slop-sections` + Gate do `oc-frontend-vault`).
* **Evidências obrigatórias antes de qualquer aprovação:**
  1. **Testes Unitários & Concorrência (`Vitest`):** 2 reservas simultâneas no mesmo horário (1 sucesso, 1 `SLOT_UNAVAILABLE`), durações 15/30/45/60/75 min, adição de horário extra, trava de horário, RBAC impedindo `BARBER` em rotas `ADMIN`, cálculo de promoção ativa/expirada, créditos e expiração de pacotes.
  2. **Testes E2E Reais no Navegador (`Playwright` — `390x844` mobile e `1440x900` desktop):**
     * Fluxo completo do Cliente (`/agendar` → conflito bloqueado → `/minha-conta` cancelar/remarcar).
     * Fluxo completo do Barbeiro Gustavo (`BARBER`: agenda, status, horário extra, trava refletindo em `/agendar`, bloqueio em rotas `ADMIN`).
     * Fluxo completo do Admin Thiago (`ADMIN`: editar serviço/preço, criar promoção refletindo na LP e `/agendar`, ativar pacote e abater crédito).
     * Inspeção visual de **todas as dobras** da Landing Page em desktop e mobile (zero console errors, zero imagem quebrada, zero overflow, zero texto sobre rosto, zero AI-slop).
  3. **Build & Tipagem:** `npm run typecheck`, `npm run build` e `npm test` passando com exit code `0`.

---

## 8. Execução Autônoma em 6 Fases & Entrega Final

> **Modo de operação autônomo:** O Clock conduz **todas as 6 fases sem interromper o usuário** entre etapas. Todos os portões intermediários são auditados e aprovados pelo agente `qa-gatekeeper-minimal`. O Clock só aciona o usuário na **primeira entrega da primeira prévia completa funcionando**, acompanhada do relatório `RELATORIO_ENTREGA.md`.

1. **Fase 0 — Bootstrap & Criação do Agente Validador:** Ler `SPEC.md`, inspecionar `assets-originais/`, criar `qa-gatekeeper-minimal` via MCP.
2. **Fase 1 — Design System (`oc-frontend-vault`) + Tratamento de Fotos com IA + Fundação Backend (em paralelo):**
   * *Frontend (Antigravity Neon):* Consultar `oc-frontend-vault`, criar `DESIGN.md` (3 camadas Aura) + tokens + componentes base; melhorar/harmonizar as fotos de `assets-originais/` com IA e gerar ícones PWA.
   * *Backend (Claude Opus + Codex):* Scaffold Next.js + Prisma + PostgreSQL + seed real (18 serviços, 3 pacotes, Thiago `ADMIN` + barbeiro, Gustavo `BARBER`) + Auth.js (E-mail/Senha + Google OAuth) + PWA.
   * *Validação interna:* `qa-gatekeeper-minimal` aprova Fase 1.
3. **Fase 2 — Motor de Agendamento "Zero Erros" (Claude Opus, `effort: high`):**
   * Algoritmo completo + transações anti-conflito + horários extras/travas + promoções + créditos de pacotes + suite Vitest completa → *Aprovação `qa-gatekeeper-minimal`*.
4. **Fase 3 — Fluxo do Cliente (`/agendar` + `/minha-conta` — Codex):**
   * Mobile-first em 4 passos, preservação de estado no login Google, `.ics`, área do cliente com saldo de pacotes, cancelar/remarcar → *Aprovação `qa-gatekeeper-minimal`*.
5. **Fase 4 — Painel dos Barbeiros & Admin (`/painel` — Codex):**
   * Agenda mobile, status 1 toque, encaixe manual, gestão livre de horários (escala/extras/travas) para Gustavo e Thiago + CRUD total de serviços, promoções, pacotes/créditos e equipe para Thiago (`ADMIN`) → *Aprovação `qa-gatekeeper-minimal`*.
6. **Fase 5 — Landing Page Premium (`/` — Antigravity Neon + Claude Sonnet Copy):**
   * Copy real (`oc-copywriting`) + Landing Page seguindo `oc-frontend-vault` + `oc-site-premium` + `anti-ai-slop-sections`, integrada ao banco (serviços, pacotes e promoções reais) + slider *Antes & Depois* → *Aprovação visual desktop/mobile `qa-gatekeeper-minimal`*.
7. **Fase 6 — Blindagem Final, E2E Completo & Relatório (`RELATORIO_ENTREGA.md`):**
   * Auditoria adversarial de segurança/RBAC + suite Playwright completa (Cliente + Gustavo + Thiago + LP mobile/desktop) + geração do **`RELATORIO_ENTREGA.md`** na raiz do projeto → **Apresentação da 1ª Prévia Completa ao usuário**.
