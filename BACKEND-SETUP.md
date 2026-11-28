# Fundação local — Fase 1

Node.js 22.16+ e npm. Execute `npm ci`, copie `.env.example` para `.env` e gere um `AUTH_SECRET` exclusivo conforme a instrução do exemplo. O arquivo `.env` e os dados do banco são ignorados pelo Git.

Em um terminal, execute `npm run db:start` e deixe o processo aberto. O projeto instala PostgreSQL 17 real dentro das dependências, mantém o cluster em `.postgres-local/data`, usa a porta local 5433 e restringe a escuta a 127.0.0.1. Ctrl+C encerra o banco preservando os dados. Uma segunda chamada detecta a instância existente. Não requer Docker, psql global ou serviço de Windows.

Em outro terminal: `npm run db:push`, `npm run db:seed`, `npm run db:verify`, `npm test`, `npm run typecheck`, `npm run build`. Para desenvolvimento: `npm run dev`.

As contas locais `thiago@minimal.test` (ADMIN), `gustavo@minimal.test` (BARBER) e `cliente@minimal.test` (CLIENT) usam a senha de demonstração **Minimal@2026**, armazenada como bcrypt com custo 12. Nunca use essas contas em produção. O seed rejeita NODE_ENV=production sem ALLOW_DEMO_SEED=true. Ele adiciona registros ausentes e preserva configurações, preços, senhas, saldo e validade já editados.

`/api/auth/signin` fornece o login funcional da fundação. O cliente da próxima fase pode usar `signIn("credentials", ...)`. `isGoogleAuthConfigured` em `src/lib/auth-config.ts` permite à UI ocultar/desabilitar Google com mensagem quando faltam as chaves. Configure GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET e autorize o callback `/api/auth/callback/google` no console Google. Nenhum segredo é necessário para o login por senha além de AUTH_SECRET. Google OAuth não pode ser validado ponta a ponta sem chaves reais.

`requireAuth()` retorna o usuário atual do banco; `requireRole(["ADMIN"])` e `requireBarberOrAdmin()` lançam AuthorizationError com status 401/403. As próximas rotas devem converter esse erro em resposta HTTP apropriada e conferir propriedade da agenda, além do papel. Role do JWT não autoriza operações: o helper consulta o papel atual no banco. Cookies seguem os padrões HttpOnly/SameSite=Lax do Auth.js e Secure em HTTPS.

`db:push` instala também btree_gist e a exclusão atômica de intervalos [startAt,endAt) ativos por barbeiro. Mantê-la nas migrações é obrigatório. Na Fase 2, converter a violação 23P01 em SLOT_UNAVAILABLE e usar transações para disponibilidade, pacotes e remarcação. Não editar agendamentos fora do motor de agendamento.

`db:migrate` aplica as duas migrações versionadas para uma base vazia de produção. A base local já recebeu o baseline das duas migrações após db:push. A conexão de produção deve poder instalar btree_gist ou receber a extensão previamente do administrador. `node scripts/db-migration-check.mjs` valida a aplicação em uma base local temporária vazia, removida ao final.

As dependências transitivas de @prisma/config têm overrides para deepmerge-ts 8.0.2 e effect 3.22.1, pois as versões originais possuem avisos de segurança. O deploy de migrações, a geração do cliente e o build foram verificados com esses overrides. Auth.js está na versão 5.0.0-beta.32 e Vitest em 5.1.2.

PWA nesta fase contém manifesto e metadados Apple. Os ícones são responsabilidade do ajudante de mídia, e /agendar será criado na Fase 3. A página raiz é somente um placeholder. O arquivo src/app/tokens.css importa os tokens de src/styles/tokens.css entregues pelo ajudante de design. Não há layout visual final nesta fase.

skills: inline [oc-showcase]
