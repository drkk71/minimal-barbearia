# RELATÓRIO DE ENTREGA: Minimal Barbearia (1ª Prévia Completa)

> Fase 6: blindagem final, bateria completa e relatório.
> Data da bateria fresca: **2026-11-28**, Windows, Node **v22.16.0**, Next.js **16.4.6**, PostgreSQL **17.6**.
> Todos os números deste documento vêm de comandos executados nesta data ou dos arquivos do projeto (`SPEC.md`, `DESIGN.md`, `MEDIA_MANIFEST.md`, `BACKEND-SETUP.md`, `FOUNDATION-EVIDENCE.md`, `LANDING_COPY.md`, `prisma/seed.ts`, `prisma/schema.prisma`) e do histórico Git.

---

## 1. Visão geral: tudo que foi construído

A Minimal Barbearia agora tem quatro partes, todas ligadas ao mesmo banco:

- um **site de apresentação** com dados reais;
- um **agendamento online** feito para o celular, sem exigir login antes da escolha;
- uma **área do cliente**;
- um **painel** para a equipe e para o dono.

### 1.1 Rotas

| Rota | Para quem | O que faz |
|---|---|---|
| `/` | Público | Landing Page Premium. Mostra serviços, promoções e pacotes lidos do PostgreSQL, os profissionais Thiago e Gustavo, a galeria Antes & Depois com slider, o espaço, as avaliações reais 5.0, a localização, os horários, o FAQ e o CTA final. |
| `/agendar` | Público (login só na confirmação) | Fluxo em 4 passos: serviços → barbeiro (Thiago, Gustavo ou "Qualquer disponível") → data e horário → confirmação. Aceita `?barber=<slug>`. A promoção do dia é aplicada sozinha. A tela de sucesso tem o arquivo de agenda `.ics`. |
| `/minha-conta` | `CLIENT` logado | Próximos agendamentos, histórico e pacotes ativos com saldo e validade. Permite cancelar e remarcar. |
| `/painel` | `BARBER` e `ADMIN` | Agenda do dia, status em 1 toque, encaixe de balcão, escala semanal, horários extras e travas. O Thiago (`ADMIN`) também gerencia serviços, promoções, pacotes e créditos, equipe, configurações e o resumo operacional. |
| `/entrar` | Público | Login dedicado por e-mail e senha. O botão Google aparece desabilitado, com aviso, enquanto as chaves não forem configuradas. |
| `/api/*` | API REST | 32 route handlers listados pelo `npm run build`, incluindo `/api/auth/[...nextauth]` e `/api/auth/register`. Todos validam com Zod e aplicam RBAC no servidor. |
| `/api/health` | Monitoramento | Confirma que o app está conectado ao PostgreSQL. |
| `/manifest.webmanifest` | PWA | Manifesto estático com ícones `192x192`, `512x512` (`maskable`) e `apple-touch-icon`, e `theme-color #050505`. |

### 1.2 Regras de negócio implementadas

- **18 serviços reais** (seed em `prisma/seed.ts`), de R$ 15,00 a R$ 60,00, com durações de 15 a 75 min e categorias Cabelo, Acabamento, Barba, Combos e Estética.
- **3 pacotes promocionais de 30 dias**, cada um com 4 créditos:
  - *4x Cortes e Barba*: R$ 150,00
  - *Pacote 4 Cortes*: R$ 100,00
  - *Pacote 4 Barbas*: R$ 70,00

  O pacote é comprado na barbearia e ativado pelo Thiago no `/painel`. O saldo desce de 4 até 0, e cada movimento fica registrado em `PackageUsageLog`. O sistema bloqueia o uso de pacote vencido ou zerado.
- **Promoção automática de Segunda a Quarta (−R$ 5,00)** em 5 serviços. É gravada no seed como 5 promoções recorrentes `FIXED_PRICE` com `daysOfWeek = [1,2,3]`:

  | Serviço | Seg–Qua | Qui–Sáb (valor cheio) |
  |---|---|---|
  | Corte | R$ 30,00 | R$ 35,00 |
  | Corte e Barba | R$ 50,00 | R$ 55,00 |
  | Corte, Barba e Sobrancelha | R$ 55,00 | R$ 60,00 |
  | Corte e Sobrancelha | R$ 38,00 | R$ 43,00 |
  | Barba | R$ 20,00 | R$ 25,00 |

  O preço depende do **dia da visita** (fuso `America/Sao_Paulo`), não do dia em que o cliente agenda. Os outros 13 serviços continuam com o preço normal todos os dias. O Thiago pode editar os dias da promoção no painel; o E2E "painel permite editar os dias da promoção recorrente" testa isso.
- **RBAC estrito no servidor**. O papel é sempre consultado no banco a cada operação; o papel gravado no token de login não autoriza nada.
  - **Thiago: `ADMIN`** e também barbeiro. Tem controle total.
  - **Gustavo: `BARBER`**. Mexe só na própria agenda, escala, extras e travas. Recebe 403 em `/api/admin/*` e na agenda de outro barbeiro.
  - **`CLIENT`**. Vê só os próprios agendamentos e pacotes.
- **Cadastro de novos barbeiros pelo Thiago.** O barbeiro cadastrado no `/painel`:
  - aparece no `/agendar`;
  - tem login próprio no `/painel`, restrito às abas "Minha Agenda" e "Meus Horários";
  - recebe foto por URL opcional. Sem foto, aparece um monograma com as iniciais.

  Esse fluxo é testado no E2E "admin cadastra equipe, edita escala com pausa nula e gerencia dia inteiro".
- **Escopo negativo respeitado:** nenhum botão ou integração de WhatsApp no painel e **nenhum gateway de pagamento online**. O pagamento é 100% presencial: Dinheiro, Pix, Débito e Crédito.

### 1.3 Credenciais de teste locais

Valores exatos de `prisma/seed.ts` e `BACKEND-SETUP.md`:

| Pessoa | E-mail | Senha | Papel |
|---|---|---|---|
| Thiago Fernandes (dono) | `thiago@minimal.test` | `Minimal@2026` | `ADMIN` (+ perfil de barbeiro `thiago`) |
| Gustavo (barbeiro) | `gustavo@minimal.test` | `Minimal@2026` | `BARBER` (perfil `gustavo`) |
| Cliente de teste | `cliente@minimal.test` | `Minimal@2026` | `CLIENT`, com o pacote de demonstração "Pacote 4 Cortes" (4 créditos) |

> ⚠️ Essas contas existem **só para uso local**. A senha fica guardada como bcrypt com custo 12. O seed **se recusa a rodar** com `NODE_ENV=production` se `ALLOW_DEMO_SEED=true` não estiver definido. Nunca use essas senhas em produção (veja a §5.2).

---

## 2. Arquitetura e integração

| Camada | Implementação |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript strict |
| Estilo | Tailwind CSS v4 + `src/styles/tokens.css` + CSS Modules por área |
| Banco | **PostgreSQL 17.6** local real via `embedded-postgres` (porta **5433**, só em `127.0.0.1`, dados em `.postgres-local/data`, sem Docker) |
| ORM | Prisma 6.19.3. 3 migrações versionadas: `202611270001_foundation`, `202611270002_constraints`, `20261128040000_recurring_promotions`. 16 tabelas. |
| Auth | Auth.js v5 (`next-auth` 5.0.0-beta.32): E-mail/Senha (bcryptjs + Zod) e Google OAuth pronto por `.env`. Cookies HttpOnly + SameSite=Lax, e Secure em HTTPS. |
| Testes | Vitest 5.1.2 contra o PostgreSQL real e Playwright em desktop `1440x900` e mobile `390x844` |

### 2.1 Motor de agendamento "Zero Erros"

- **Anti double-booking em duas camadas:**
  1. A extensão `btree_gist` e a constraint `appointment_no_overlap` (`EXCLUDE USING gist ("barberId" WITH =, tstzrange("startAt","endAt",'[)') WITH &&)`), aplicada só quando `status IN ('CONFIRMED','IN_PROGRESS')`.
  2. `SELECT ... FOR UPDATE` em ordem fixa e acíclica: Appointment → BarberProfile (ordenado por id) → ClientPackage.

  Uma violação `23P01` vira `SLOT_UNAVAILABLE`. Duas reservas simultâneas resultam em exatamente 1 sucesso e 1 rejeição.
- **Disponibilidade:** `(WorkingHours ∪ ExtraAvailability) − (Almoço ∪ TimeBlock ∪ Appointments ativos)`. A grade começa de 30 em 30 min (`ShopSettings.slotIntervalMinutes`) e só oferece horários em que o bloco inteiro cabe livre.
- **Fuso:** gravação em UTC; cálculo e exibição em `America/Sao_Paulo`; agendamento no passado é bloqueado.
- **Horários extras** em qualquer data, inclusive domingo, que é folga padrão.
- **Travas** de um horário ou do dia inteiro, com reflexo imediato no `/agendar`.
- **Escala sem almoço imposto:** os 14 registros de `WorkingHours` têm `breakStart`/`breakEnd` nulos (`seededBreaksNull: true`). O horário é Seg–Sex 08:00–20:00, Sáb 08:00–18:00 e Dom folga.
- **Promoções:** `FIXED_PRICE` ou `PERCENT`, com vigência `startsAt`/`endsAt`. Podem ser **recorrentes** (`daysOfWeek`, protegido pelo check `promotion_days_of_week_valid`) ou pontuais. O Thiago também pode criar uma promoção geral para "Todos os serviços ativos".
- **Pacotes:** `Package` → `ClientPackage` → `PackageUsageLog`. O consumo trava o crédito com `FOR UPDATE`. O cancelamento devolve o crédito. A remarcação rejeita data posterior ao vencimento do pacote (`PACKAGE_EXPIRED`).
- **Agenda pessoal:** a tela de sucesso gera um arquivo `.ics`.

### 2.2 PWA

`/manifest.webmanifest` traz:

- os ícones gerados a partir da logo oficial (o `512x512` com `purpose: maskable`);
- o `apple-touch-icon`;
- `theme-color #050505`;
- a meta literal `<meta name="apple-mobile-web-app-capable" content="yes">` no HTML de produção.

O app pode ser instalado na tela inicial e usado para `/agendar` e `/painel`.

### 2.3 Google OAuth

O provider só é ativado quando `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão definidos (`isGoogleAuthConfigured` em `src/lib/auth-config.ts`). Sem as chaves, o botão aparece desabilitado com aviso claro, e o login por e-mail e senha funciona normalmente. **O fluxo Google não foi validado de ponta a ponta**, porque isso exige chaves reais.

---

## 3. Sistema de frontend (`oc-frontend-vault` + `DESIGN.md`) e mídia

### 3.1 Design system

- **Fontes do cofre:**
  - Asimov `barbershop-landing-51` (Blade & Co.), com `noir-luxury-fragrance` como referência secundária;
  - Aura `immersive-worlds`;
  - Polo BR `ref-hodiie-odontologia`;
  - CTAs de `cta-recipes.css`.
- **Tipografia:** `Syne` (display), `Inter` (corpo) e `JetBrains Mono` (rótulos, preços e horários com `tabular-nums`).
- **Cores:**
  - fundo em 4 degraus: `#050505`, `#0A0A0A`, `#121212` e `#18181B`;
  - acento latão `#C8A97E`, usado em no máximo 8% da área;
  - ruptura clara em pedra mineral `#F4F3EF`.
- **Tokens em 4 camadas** (A1, A2, B e C) em `src/styles/tokens.css`, com `@theme inline` do Tailwind v4.
- **Ritmo das dobras da LP:** nunca mais de 2 dobras seguidas no mesmo fundo. Há duas rupturas tonais claras, em Pacotes e em Localização/Horários. O footer em pitch `#050505` contrasta com o CTA final.
- **Modo leve `[data-mode="conversion"]`** em `/agendar`, `/minha-conta` e `/painel`. Usa os mesmos tokens, sem glass nem efeitos pesados, pensado para 4G.
- **Proteções anti-AI-slop:**
  - nada de indigo/violeta;
  - nenhuma métrica, bio ou depoimento inventados (só as avaliações reais do AppBarber);
  - `prefers-reduced-motion` respeitado;
  - conteúdo 100% visível sem JavaScript;
  - Hero mobile sem texto sobre rosto e sem CTA encoberto;
  - zero overflow horizontal em 390 px;
  - rótulos de transparência obrigatórios na galeria.

### 3.2 Imagens do site (`MEDIA_MANIFEST.md`)

| Arquivo | Origem | Observação |
|---|---|---|
| `public/images/logo-minimal.png` (1024x1024) | **Original tratado deterministicamente** a partir de `assets-originais/logo.jpg` (150x150) | Ampliação Lanczos, ajuste de níveis e nitidez. Mesmo "m" cursivo. Não é vetor. |
| `public/icons/icon-192x192.png`, `icon-512x512.png`, `apple-touch-icon.png` | **Original tratado** (a partir da logo tratada) | Tamanhos exatos de 192, 512 e 180 px |
| `public/images/thiago-editorial.png` (640x800) | **Original tratado** a partir de `assets-originais/thiago.jpg` (150x150) | Recorte por segmentação (`u2net_human_seg`) e fundo obsidian. Nenhum pixel do rosto foi gerado por IA; uma restauração por IA foi **rejeitada** porque alterou o rosto. |
| `public/images/gustavo-editorial.png` (640x800) | **Original tratado** a partir de `assets-originais/gustavo.png` (800x800) | Mesmo método. Fisionomia preservada. |
| `public/images/hero-barbearia.png` (1376x768) | **Gerado por IA** | Bancada grafite com ferramenta em latão. Ilustrativo. |
| `public/images/espaco-minimal.png` (1672x941) | **Gerado por IA** | Interior ilustrativo, **não é o salão real**. |
| `public/images/antes-depois-1-antes.png` e `antes-depois-1-depois.png` | **Gerados por IA** | Pessoa fictícia. Na LP leva o rótulo **"Demonstração ilustrativa gerada por IA"**. |
| `public/images/antes-depois-2-antes.png` | **Gerado por IA** | Segunda pessoa fictícia |
| `public/images/antes-depois-2-depois.png` | **Fallback provisório** | Só um ajuste tonal determinístico do "antes", sem mudança de corte. Na LP leva o rótulo **"Prévia provisória — tratamento de imagem"**. |

Todos os 12 PNG passaram em `Image.verify()` e na checagem de dimensões. Os SHA-256 estão em `MEDIA_MANIFEST.md`.

### 3.3 Pendências recomendadas ao dono

1. **Foto do Thiago em resolução maior.** A original tem só 150x150 px. O tratamento preserva a identidade, mas não recupera detalhes que não existem; em tela grande a imagem continua suave.
2. **Fotos reais do espaço** para substituir `espaco-minimal.png`.
3. **Fotos reais de Antes & Depois**, com autorização dos clientes, para substituir os dois pares ilustrativos ou provisórios. Os rótulos de transparência devem ficar até essa troca.
4. **Confirmar o estacionamento.** A `SPEC.md` não fala de vaga, e o `LANDING_COPY.md` marca o item `[A CONFIRMAR]`; por isso o site não afirma nada sobre estacionamento.
5. **Confirmar a descrição da "Camuflagem":** é para cabelo, barba ou ambos? Está marcada `[A CONFIRMAR]` no `LANDING_COPY.md`.

---

## 4. Auditorias do `qa-gatekeeper-minimal` e resultados dos testes

Nenhuma fase foi dada como pronta sem aprovação formal do validador. As fases 1 a 5 foram reprovadas pelo menos uma vez, corrigidas e reauditadas até sair o **APROVADO**.

### Fase 1: Design System, Mídia e Fundação Backend

**REPROVADA** na 1ª auditoria, por cinco motivos:

| Item | Problema | Correção |
|---|---|---|
| F1 | A galeria Antes & Depois prometia "Resultado real" com fotos geradas por IA. | Textos honestos e rótulos obrigatórios de transparência para os pares 1 e 2 (`DESIGN.md`, `design-preview.html`). |
| F2 | O Thiago aparecia borrado e os dois retratos tinham fundo cinza claro. | Recorte por segmentação e fundo obsidian, com a fisionomia preservada. A restauração do Thiago por IA foi rejeitada (commit `aa4e965`). |
| F3 | A prévia trazia bios e títulos inventados. | Ficaram só "Dono · Barbeiro" para o Thiago e "Barbeiro" para o Gustavo. |
| F4 | O seed impunha um almoço que a SPEC não prevê. | Pausas nulas para os dois barbeiros, inclusive na base já existente, e checagem `seededBreaksNull` no `db:verify` (commit `854210e`). |
| F5 | Faltava a meta `apple-mobile-web-app-capable`. | Meta literal adicionada e ícone `maskable` incluído no manifesto (commit `854210e`). |

**APROVADA** na reauditoria. Os entregáveis aprovados foram registrados no commit `c3aac52`.

### Fase 2: Motor de Agendamento "Zero Erros"

**REPROVADA**, por duas brechas encontradas com uma sonda adversarial:

| Item | Problema | Correção |
|---|---|---|
| F2-01 | Era possível remarcar um horário pago com pacote para depois do vencimento do pacote. | A remarcação trava o `ClientPackage` com `FOR UPDATE` e rejeita `PACKAGE_EXPIRED`. |
| F2-02 | Um horário extra podia "reabrir" o almoço. | O almoço passou a ser subtraído junto com travas e agendamentos, seguindo a fórmula da SPEC §4. |

Correções no commit `fe448df`, com 2 testes de regressão (47 testes no total naquele momento). **APROVADA** na reauditoria.

### Fase 3: `/agendar` + `/minha-conta`

**REPROVADA** por três ajustes visuais:

| Item | Problema | Correção |
|---|---|---|
| F3-01 | Faltava contraste no horário selecionado durante o hover. | Corrigido no commit `1335132`. |
| F3-02 | A tipografia do `button` estava errada. | Corrigida no commit `1335132`. |
| F3-03 | O diálogo não estava centralizado e o título não usava a fonte display. | Corrigido no commit `b5fbe34`. |

Cada correção ganhou asserção E2E. **APROVADA** na reauditoria.

### Fase 4: `/painel`

**REPROVADA** em quatro itens, F4-01 a F4-04, todos corrigidos no commit `71da62e`:

- **Retratos do novo barbeiro:** o barbeiro sem foto mostrava o ícone do app no lugar do retrato. Agora há o campo "Foto (URL opcional)" e, sem foto, um monograma com as iniciais. Isso vale no `/agendar` e no painel.
- **Resumo administrativo:** passou para o motor (`getAdminSummary`), com checagem explícita de `ADMIN`.
- **Cabeçalho do painel no celular:** layout ajustado.
- **Cobertura E2E do novo barbeiro:** o barbeiro cadastrado aparece no `/agendar` e entra no `/painel` só com "Minha Agenda" e "Meus Horários". Recebe 403 em `/api/admin/*` e na escala, nos extras e na agenda de outro barbeiro.

**APROVADA** na reauditoria.

### Fase 5: Landing Page Premium `/`

**REPROVADA** em dois itens, corrigidos no commit `f5f5ef9`:

| Item | Problema | Correção |
|---|---|---|
| F5-01 | Os retratos não ocupavam a largura do cartão no celular. | Fotos do Thiago e do Gustavo passaram a ocupar todo o cartão no mobile. |
| F5-02 | Faltava contraste tonal entre FAQ, CTA Final e Footer. | Passagem entre as três dobras corrigida. |

**Promoção automática Seg–Qua:** foi um pedido adicional, implementado no banco e no motor (commit `b565a2a`: migração `daysOfWeek`, preço pelo dia da visita, edição no painel) e destacado na Landing Page (commit `b0d5987`). A reauditoria "Reauditar Fase 5 e promoção Seg a Qua" resultou em **APROVADO**.

### 4.1 Bateria fresca de hoje (2026-11-28)

| # | Comando | Exit | Resultado real |
|---|---|---|---|
| 1 | `npm run db:verify` | **0** | 18 serviços, 3 pacotes, 2 barbeiros, 1 configuração, 14 escalas, 3 usuários. `seededBreaksNull: true`, `btreeGist: true`, `selectForUpdate: true`, PostgreSQL 17.6 on x86_64-windows. |
| 2 | `node scripts/db-migration-check.mjs` | **0** | `Clean migration deployment verified: 16 tables, btree_gist and atomic exclusion constraint.` |
| 3 | `npm run typecheck` | **0** | `tsc --noEmit` sem erros |
| 4 | `npm test` (Vitest 5.1.2) | **0** | **5 arquivos, 56 testes aprovados** (5.42 s) |
| 5 | `npm run build` | **0** | Compilação, TypeScript e geração das páginas (7/7) concluídas. Lista de rotas na §1.1. |
| 6 | `npm run test:e2e -- --workers=1` contra `npx next start -p 3000` | **0** | **40 testes aprovados** (1.5 min): 20 no projeto desktop `1440x900` e 20 no mobile `390x844`. |
| 7 | `npm run db:verify` (depois do E2E) | **0** | Contagens idênticas às do item 1. O seed continua intacto. |

O servidor temporário da porta 3000 foi **encerrado** ao final; confirmei que a porta ficou livre.

O PostgreSQL local já estava rodando na porta 5433 e continuou rodando.

O Vitest mostra um aviso informativo do Vite (`configLoader: 'native'`) sobre o formato do `vitest.config.ts`. Ele não afeta o resultado.

**O que os 40 E2E cobrem**, em `e2e/foundation`, `fase3-client`, `fase4-painel` e `fase5-landing`, nos dois tamanhos de tela:

- **Fundação:** health, manifesto e sessão HttpOnly com o papel do usuário.
- **Cliente:**
  - escolhe serviços sem barreira de login;
  - vê o preço mudar entre segunda e quinta, inclusive após recarregar;
  - cria conta, usa o pacote, confirma, baixa o `.ics`, remarca e cancela;
  - tem o conflito de horário bloqueado sem perder os serviços escolhidos;
  - não consegue elevar o próprio papel no cadastro;
  - vê o aviso claro do Google indisponível.
- **Painel:**
  - o painel exige login;
  - o cliente recebe acesso restrito;
  - o Gustavo opera só a própria agenda, status, encaixe, extras e travas;
  - o Thiago administra catálogo, promoções (inclusive a geral e a recorrente), pacotes, créditos, resumo e equipe.
- **Landing Page:**
  - dados reais do banco e JSON-LD;
  - zero overflow, zero imagem quebrada e console limpo;
  - `prefers-reduced-motion` sem conteúdo preso invisível;
  - página sem JavaScript com todo o conteúdo visível e o FAQ funcionando.

---

## 5. Guia passo a passo

### 5.1 Rodar localmente

Pré-requisitos: Node.js 22.16+ e npm. Não precisa de Docker.

```bash
npm ci
cp .env.example .env
# gere um AUTH_SECRET exclusivo e cole no .env:
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

**Terminal 1** (deixe aberto; Ctrl+C encerra preservando os dados):

```bash
npm run db:start        # PostgreSQL 17.6 real em 127.0.0.1:5433
```

**Terminal 2:**

```bash
npm run db:push         # cria o schema + btree_gist + exclusão atômica + checks
npm run db:seed         # 18 serviços, 5 promoções Seg–Qua, 3 pacotes, 2 barbeiros, 1 cliente de teste
npm run db:verify       # confere contagens e travas

# produção local
npm run build
npm run start           # http://localhost:3000

# ou desenvolvimento
npm run dev
```

**Testes:**

```bash
npm test
npm run typecheck
npm run test:e2e -- --workers=1
```

O Playwright sobe o `npm run dev` sozinho. Se já houver um servidor na porta 3000, ele reaproveita esse servidor.

### 5.2 Colocar em produção (Vercel + Supabase ou Neon + Google)

**1) Banco gerenciado (Supabase ou Neon)**

- Crie um projeto PostgreSQL e copie a connection string para `DATABASE_URL`.
- **Habilite a extensão `btree_gist`.** A migração `202611270002_constraints` executa `CREATE EXTENSION IF NOT EXISTS btree_gist`, então o usuário da conexão precisa de permissão para isso. Se não tiver, rode antes, como administrador: `CREATE EXTENSION IF NOT EXISTS btree_gist;`
  - Supabase: *Database → Extensions → btree_gist*.
  - Neon: o comando SQL acima, no editor do console.
- Aplique as 3 migrações versionadas com a `DATABASE_URL` de produção:

  ```bash
  npx prisma migrate deploy
  ```

  **Não use `db:push` em produção.** Esse comando é só para o banco local.

**2) Dados iniciais sem senha fraca**

O `prisma/seed.ts` cria o catálogo real (18 serviços, 5 promoções Seg–Qua, 3 pacotes), mas também cria as contas de demonstração com a senha `Minimal@2026` e o pacote de teste do cliente. Por isso ele se recusa a rodar em `NODE_ENV=production`. Ainda **não existe um seed só de produção**. Caminho recomendado:

- Rode o seed **uma única vez** com `ALLOW_DEMO_SEED=true`, logo após o `migrate deploy`.
- **Imediatamente** depois:
  1. Troque o e-mail e a senha do Thiago e do Gustavo por credenciais reais. Gere o hash com `node -e "require('bcryptjs').hash('SENHA_FORTE',12).then(console.log)"` e atualize `User.passwordHash`, por exemplo pelo `npx prisma studio`.
  2. Remova o `cliente@minimal.test` e o `ClientPackage` `demo-client-package`.
- Recomendação para a próxima iteração: criar um seed específico de produção, sem contas de demonstração.

**3) Google OAuth 2.0 (Google Cloud Console)**

1. *APIs e serviços → Tela de consentimento OAuth*: configure como Externo, com o nome "Minimal Barbearia" e o e-mail de suporte.
2. *Credenciais → Criar credenciais → ID do cliente OAuth*, tipo **Aplicativo da Web**.
3. **Origens JavaScript autorizadas:** `https://SEU-DOMINIO`. Para testes locais, adicione também `http://localhost:3000`.
4. **URIs de redirecionamento autorizados:** `https://SEU-DOMINIO/api/auth/callback/google`. Localmente, `http://localhost:3000/api/auth/callback/google`.
5. Copie os valores para `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`. Com eles definidos, o botão Google é ativado sozinho.

**4) Deploy na Vercel**

1. Importe o repositório Git na Vercel. O framework Next.js é detectado sozinho, e o build padrão `npm run build` já executa `prisma generate && next build`.
2. Em *Settings → Environment Variables*, defina:

   | Variável | Valor |
   |---|---|
   | `DATABASE_URL` | String do Supabase ou Neon. Prefira a URL com pooling para serverless. |
   | `AUTH_SECRET` | Um valor novo e exclusivo para produção, gerado com o comando da §5.1 |
   | `AUTH_URL` | `https://SEU-DOMINIO` |
   | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Os valores do passo 3 |

3. Rode `npx prisma migrate deploy` contra o banco de produção antes do primeiro deploy, ou a cada nova migração.
4. Depois do deploy, confira:
   - `/api/health` deve responder 200 com o banco conectado;
   - `/manifest.webmanifest`;
   - o login por senha e pelo Google;
   - a instalação do PWA no Android e no iOS.
5. O HTTPS da Vercel ativa os cookies `Secure` do Auth.js automaticamente.

---

*Relatório gerado na Fase 6. As fontes técnicas detalhadas são `SPEC.md`, `DESIGN.md`, `MEDIA_MANIFEST.md`, `BACKEND-SETUP.md`, `FOUNDATION-EVIDENCE.md` e `LANDING_COPY.md`.*
