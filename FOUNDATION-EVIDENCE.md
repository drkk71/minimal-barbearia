# Evidências — Fundação Backend / Infra, Fase 1

Execução local Windows, Node v22.16.0, 2026-11-27. Implementação pronta para revisão do qa-gatekeeper-minimal; este registro não substitui a aprovação formal da fase.

| Verificação executada | Resultado |
| --- | --- |
| npm install | exit 0; dependências instaladas |
| npm run db:start | PostgreSQL 17.6 real iniciado; segunda chamada detectou instância existente com exit 0 |
| npm run db:push | exit 0; schema sincronizado; btree_gist, exclusão de intervalos e checks instalados |
| npm run db:seed (duas execuções) | exit 0; sem duplicar registros |
| npm run db:verify | exit 0; 18 serviços, 3 pacotes, 2 barbeiros, 1 configuração, 14 escalas, 3 usuários; btree_gist e SELECT FOR UPDATE confirmados |
| npm run db:migrate | exit 0; duas migrações registradas, nenhuma pendente |
| node scripts/db-migration-check.mjs | exit 0; migrações aplicadas em banco vazio temporário: 16 tabelas e exclusão atômica presentes |
| npm test | exit 0; 1 arquivo, 3 testes aprovados |
| npm run test:e2e | exit 0; 4 testes aprovados em 11.8s, desktop 1440×900 e mobile 390×844 |
| npm run typecheck | exit 0; TypeScript strict |
| npm run build | exit 0; compilação, tipagem e geração estática concluídas |
| npm audit | exit 0; zero vulnerabilidades |

Os testes unitários/integração validam credenciais reais com bcrypt, senha inválida, entrada inválida, 401 sem sessão, 403 para elevação indevida e autorização pelo papel atual do banco. A concorrência real aceita exatamente uma das duas reservas simultâneas, permite o intervalo adjacente e ignora sobreposição cancelada. O motor completo (incluindo tradução de erro para SLOT_UNAVAILABLE, disponibilidade, pacotes e remarcação) pertence à Fase 2.

Playwright acessa /api/health conectado ao PostgreSQL, manifesto e placeholder sem erro de página nem overflow. O login via HTTP do Auth.js gera uma sessão autenticada de Gustavo, com ID e papel BARBER e cookie HttpOnly/SameSite=Lax. O login Google está configurado e condicionado às variáveis de ambiente, mas depende de chaves reais para validação OAuth externa.

A página inicial permanece intencionalmente um placeholder da infraestrutura. A identidade visual foi produzida por outro ajudante e importada sem modificar seus tokens. Os ícones PWA pertencem ao ajudante de mídia; os arquivos não estavam presentes no momento desta conferência. Manifesto e metadados já apontam para os caminhos contratados. /agendar pertence à Fase 3. Não foi declarada instalação PWA completa nem aprovação visual da landing page.

O workspace não possuía repositório Git. Foi inicializado um repositório para versionar somente os caminhos desta entrega, sem incluir .env, dados PostgreSQL, cofre ou trabalho dos outros ajudantes.

skills: inline [oc-showcase]
