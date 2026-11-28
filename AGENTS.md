# AGENTS.md — Regras do workspace `minimal`

Leitura automática para qualquer agente (Claude, Codex, Gemini, Antigravity) que trabalhe aqui.

## Frontend e sites (obrigatório)
Qualquer tarefa de criar, editar, replicar, revisar ou planejar site, landing page, dobra, UI ou design system **precisa** seguir [`FRONTEND-RULES.md`](./FRONTEND-RULES.md). Resumo:

1. Consulte o cofre [`frontend-mastery/README.md`](./frontend-mastery/README.md) antes de decidir qualquer coisa visual.
2. Siga o manual [`frontend-mastery/PLAYBOOK-FRONTEND-ELITE.md`](./frontend-mastery/PLAYBOOK-FRONTEND-ELITE.md) (7 passos).
3. Crie o `DESIGN.md` do projeto a partir de [`frontend-mastery/DESIGN-MD-TEMPLATE.md`](./frontend-mastery/DESIGN-MD-TEMPLATE.md) **antes de codar**.
4. Passe no Gate Anti-AI-Slop (PLAYBOOK §7) em desktop **e** mobile antes de entregar.
5. Em trabalho com equipe, use os papéis de [`frontend-mastery/SQUAD-FRONTEND-ELITE.md`](./frontend-mastery/SQUAD-FRONTEND-ELITE.md).
6. Ao montar qualquer dobra, volte também a [`referências visuais.txt`](./referências%20visuais.txt).

## Proteções
- `frontend-mastery/01-*` a `04-*` são fonte bruta **somente leitura**.
- Não inventar números: cite contagens e valores que existam no cofre.
- Conteúdo marcado `[REQUER LOGIN/PLANO]` não é buscado por contorno.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
