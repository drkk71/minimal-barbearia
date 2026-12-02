# Minimal Barbearia

Sistema de agendamento e site institucional para a Minimal Barbearia, em Perdões (MG). Reúne a página de apresentação, a marcação de horários pelo cliente, a área "Minha conta" e um painel de gestão para o dono e os barbeiros.

Site publicado: https://minimal-barbearia.vercel.app

![Página inicial da Minimal Barbearia](docs/landing_minimal-barbearia.jpg)

## O que o projeto faz

- Página inicial com serviços, preços, pacotes promocionais e informações da barbearia.
- Agendamento de horários por serviço e por barbeiro.
- Área do cliente com histórico e saldo dos pacotes contratados.
- Painel com dois perfis de acesso: administrador (dono) e barbeiro, cada um com as permissões do seu papel.
- Sincronização da agenda com o Google Calendar.

## Tecnologias

- Next.js 16, React 19 e TypeScript
- Tailwind CSS 4
- Prisma 6 com PostgreSQL
- Auth.js (NextAuth v5) para login
- Zod para validação de dados
- Three.js para os elementos 3D da página inicial
- Vitest (testes unitários) e Playwright (testes ponta a ponta)

## Como rodar

Requisitos: Node.js e npm.

```bash
git clone https://github.com/drkk71/minimal-barbearia.git
cd minimal-barbearia
npm install
```

Crie o arquivo `.env` com as variáveis de banco de dados e de autenticação descritas em `BACKEND-SETUP.md`. Depois:

```bash
npm run db:start   # sobe um PostgreSQL local
npm run db:push    # cria as tabelas
npm run db:seed    # carrega os serviços e os dados iniciais
npm run dev        # servidor de desenvolvimento em http://localhost:3000
```

Para rodar os testes:

```bash
npm test           # unitários
npm run test:e2e   # ponta a ponta
```

## Organização das pastas

- `src/`: código da aplicação
- `prisma/`: modelo do banco, migrações e dados iniciais
- `tests/` e `e2e/`: testes
- `scripts/`: apoio ao banco e ao build
- `SPEC.md`: especificação do sistema

## Sobre o desenvolvimento

O projeto foi desenvolvido com apoio de ferramentas de inteligência artificial. A especificação completa está em `SPEC.md`.
