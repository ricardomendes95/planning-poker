# Planning Poker

Aplicação web de Planning Poker para times ágeis estimarem tarefas em conjunto. Usuários autenticados criam salas protegidas por senha; os participantes entram informando apenas o nome e a senha da sala.

## Stack

Next.js (App Router), TypeScript, Material UI, Prisma, PostgreSQL, NextAuth e Socket.io.

## Como rodar

```bash
npm install
cp .env.example .env   # preencha DATABASE_URL, NEXTAUTH_URL e NEXTAUTH_SECRET
npx prisma migrate deploy
npm run dev
```

Gere o `NEXTAUTH_SECRET` com `openssl rand -base64 32`. A aplicação sobe em http://localhost:3000.

## Licença

MIT
