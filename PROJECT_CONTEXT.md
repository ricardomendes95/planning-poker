# Planning Poker - Contexto do Projeto

## Visão Geral
Sistema web de Planning Poker para equipes ágeis realizarem estimativas colaborativas em tempo real. Permite que usuários autenticados criem salas protegidas por senha, enquanto participantes podem entrar sem cadastro.

## Stack Tecnológica

### Frontend
- **Next.js 15** (App Router) - Framework React com SSR
- **TypeScript** - Tipagem estática
- **Material UI (MUI) v5+** - Biblioteca de componentes
- **React 18+** - Biblioteca UI

### Backend
- **Next.js API Routes** - Endpoints REST
- **Prisma ORM** - ORM para banco de dados
- **PostgreSQL (Supabase)** - Banco de dados relacional
- **NextAuth.js** - Autenticação
- **bcrypt** - Hash de senhas

### Real-time
- **Socket.io** - Comunicação bidirecional em tempo real

## Decisões Arquiteturais

### Estrutura de Pastas (App Router)
```
src/
├── app/                    # Rotas e páginas (App Router)
│   ├── page.tsx           # Home
│   ├── auth/              # Autenticação
│   ├── dashboard/         # Dashboard do usuário
│   ├── room/              # Salas de planning
│   └── api/               # API Routes
├── components/            # Componentes React reutilizáveis
│   ├── auth/             # Componentes de autenticação
│   ├── room/             # Componentes de sala
│   ├── layout/           # Layout (Navbar, Footer)
│   └── ui/               # Componentes UI genéricos
├── lib/                  # Configurações e utilitários
├── types/                # Tipos TypeScript
└── utils/                # Funções utilitárias
```

### Padrões de Nomenclatura
- **Componentes**: PascalCase (ex: `VotingCards.tsx`)
- **Arquivos de API**: kebab-case com route.ts (ex: `route.ts`, `[roomId]/route.ts`)
- **Páginas**: page.tsx dentro de pastas com nome da rota
- **Utilitários**: camelCase (ex: `validators.ts`)
- **Tipos**: PascalCase para interfaces/types (ex: `interface User {}`)

### Convenções de Código
- Usar "use client" apenas quando necessário (interatividade, hooks de estado)
- Preferir Server Components quando possível
- API Routes devem retornar NextResponse com status apropriados
- Validar dados de entrada em todas as APIs
- Usar try-catch para tratamento de erros

## Modelo de Dados (Prisma)

### Entidades Principais
1. **User** - Usuários autenticados (criadores de salas)
2. **Room** - Salas de planning poker
3. **Story** - Histórias/tarefas a serem estimadas
4. **Vote** - Votos dos participantes em histórias
5. **Account/Session/VerificationToken** - NextAuth

### Relacionamentos
- User 1:N Room (um usuário cria várias salas)
- Room 1:N Story (uma sala tem várias histórias)
- Story 1:N Vote (uma história recebe vários votos)

## Regras de Negócio

### Autenticação e Permissões
1. **Criadores (Usuários Autenticados)**:
   - DEVEM criar conta com email/senha
   - PODEM criar salas ilimitadas
   - PODEM gerenciar suas próprias salas
   - PODEM revelar votos
   - PODEM criar histórias
   - PODEM finalizar estimativas

2. **Participantes (Não Autenticados)**:
   - NÃO precisam de conta
   - Entram com nome + senha da sala
   - PODEM votar
   - PODEM ver outros participantes
   - NÃO podem revelar votos
   - NÃO podem criar histórias
   - Nome salvo em sessionStorage/localStorage

### Salas (Rooms)
- Cada sala tem nome único e senha
- Senha é hasheada com bcrypt
- Link de compartilhamento: `/room/[roomId]/join`
- Criador acessa direto: `/room/[roomId]`
- Salas podem ser ativadas/desativadas (soft delete)

### Votação
- Cards Fibonacci: 0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, ?, ☕
- Um voto por participante por história
- Votos ficam ocultos até revelação
- Apenas criador pode revelar
- Após revelação, mostra estatísticas (média, min, max)

### Histórias (Stories)
- Cada história tem título e descrição opcional
- Uma história ativa por vez
- Estado: votando → revelada → finalizada
- Histórico mantido no banco

## Fluxos Críticos

### Fluxo 1: Criador de Sala
1. Home (/) → Criar Conta (/auth/signup)
2. Registro → Login automático → Dashboard (/dashboard)
3. Dashboard → Criar Nova Sala (dialog)
4. Formulário: nome + senha → POST /api/rooms
5. Redireciona para /room/[roomId]
6. Sala de planning com controles completos

### Fluxo 2: Participante
1. Recebe link: /room/[roomId]/join
2. Formulário: nome + senha da sala
3. Valida senha via POST /api/rooms/[roomId]/join
4. Salva nome em localStorage
5. Redireciona para /room/[roomId]
6. Sala de planning com permissões limitadas

### Fluxo 3: Sessão de Planning
1. Criador cria história (título + descrição)
2. História aparece para todos via Socket.io
3. Participantes votam (seleciona card)
4. Voto enviado via WebSocket + POST /api/rooms/[roomId]/votes
5. Lista de participantes atualiza (checkmark para quem votou)
6. Criador clica "Revelar Votos"
7. Todos veem votos + estatísticas
8. Criador define estimativa final
9. Nova história ou fim da sessão

## Configurações Importantes

### Variáveis de Ambiente (.env.local)
```env
# Database
DATABASE_URL="postgresql://user:pass@host:5432/dbname"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="[gerar com: openssl rand -base64 32]"

# Socket.io (configurado automaticamente em dev)
# Pusher (alternativa - se optar por usar)
PUSHER_APP_ID=""
PUSHER_KEY=""
PUSHER_SECRET=""
PUSHER_CLUSTER=""
NEXT_PUBLIC_PUSHER_KEY=""
NEXT_PUBLIC_PUSHER_CLUSTER=""
```

### Prisma
- Provider: PostgreSQL
- ID Strategy: cuid()
- Timestamps automáticos (createdAt, updatedAt)
- Cascade delete em relacionamentos

### NextAuth
- Provider: Credentials (email/senha)
- Adapter: PrismaAdapter
- Session: JWT (stateless)
- Páginas customizadas (não usar default UI)

## APIs Principais

### Autenticação
- `POST /api/auth/signup` - Criar conta
- `POST /api/auth/[...nextauth]` - Login/logout (NextAuth)

### Salas
- `GET /api/rooms` - Listar salas do usuário (auth required)
- `POST /api/rooms` - Criar sala (auth required)
- `GET /api/rooms/[roomId]` - Detalhes da sala
- `DELETE /api/rooms/[roomId]` - Excluir sala (auth required)
- `POST /api/rooms/[roomId]/join` - Validar senha (public)

### Histórias
- `POST /api/rooms/[roomId]/stories` - Criar história (auth required)
- `GET /api/rooms/[roomId]/stories` - Listar histórias

### Votos
- `POST /api/rooms/[roomId]/votes` - Registrar voto (public)
- `POST /api/rooms/[roomId]/reveal` - Revelar votos (auth required)

## Real-time Events (Socket.io)

### Client → Server
- `join-room` - Participante entra na sala
- `leave-room` - Participante sai da sala
- `vote-cast` - Voto registrado
- `request-reveal` - Solicitar revelação (apenas criador)

### Server → Client
- `participant-joined` - Novo participante entrou
- `participant-left` - Participante saiu
- `vote-update` - Novo voto (sem mostrar valor)
- `votes-revealed` - Revelar todos os votos
- `new-story` - Nova história criada
- `story-finalized` - História finalizada

## Componentes Principais

### Componentes de Autenticação
- `LoginForm.tsx` - Formulário de login
- `RegisterForm.tsx` - Formulário de registro

### Componentes de Sala
- `RoomCard.tsx` - Card de sala no dashboard
- `CreateRoomDialog.tsx` - Dialog para criar sala
- `JoinRoomForm.tsx` - Formulário de entrada na sala
- `PlanningBoard.tsx` - Interface principal da sala
- `StoryCard.tsx` - Card de história
- `VotingCards.tsx` - Grid de cards Fibonacci
- `ParticipantsList.tsx` - Lista de participantes
- `ResultsDisplay.tsx` - Estatísticas dos votos

### Componentes de Layout
- `Navbar.tsx` - Barra de navegação
- `Footer.tsx` - Rodapé
- `LoadingSpinner.tsx` - Spinner de carregamento

## Segurança

### Autenticação
- Senhas hasheadas com bcrypt (salt rounds: 10)
- JWT para sessões (via NextAuth)
- Protected routes com middleware

### Validações
- Validar todos os inputs no backend
- Sanitizar dados antes de salvar
- Verificar permissões (criador vs participante)
- Rate limiting em APIs sensíveis (considerar)

### Senhas de Sala
- Hash com bcrypt antes de salvar
- Nunca retornar senha em APIs
- Validar no backend (não confiar no frontend)

## Decisões Tomadas

### 2025-11-11 - Decisões Iniciais
- ✅ Usar Socket.io para real-time (mais controle que Pusher)
- ✅ PostgreSQL no Supabase (free tier suficiente)
- ✅ NextAuth com Credentials Provider (email/senha)
- ✅ Material UI para acelerar desenvolvimento
- ✅ App Router do Next.js 15 (mais moderno)
- ✅ Participantes sem necessidade de cadastro (UX melhor)
- ✅ Cards Fibonacci como padrão (mais comum em Scrum)

### Próximas Decisões
- [ ] Definir estratégia de deploy (Vercel?)
- [ ] Decidir sobre testes (Jest, Playwright?)
- [ ] Escolher estratégia de backup do banco
- [ ] Definir política de retenção de dados

## Melhorias Futuras (Backlog)
- [ ] Cards personalizados (T-shirt, Powers of 2)
- [ ] Exportar resultados em CSV
- [ ] Timer para discussões
- [ ] Modo observador
- [ ] Integração com Jira/Linear
- [ ] Temas customizáveis
- [ ] PWA (Progressive Web App)
- [ ] Aplicativo mobile (React Native?)

## Referências
- Especificação completa: `planning-poker-spec.md`
- Next.js 15 Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- NextAuth Docs: https://next-auth.js.org
- Material UI: https://mui.com
- Socket.io: https://socket.io/docs
