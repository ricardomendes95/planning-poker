# Planning Poker - Especificação do Projeto

## Visão Geral
Aplicação web de Planning Poker para equipes ágeis realizarem estimativas colaborativas em tempo real. O sistema permite que usuários autenticados criem salas de planning poker protegidas por senha, enquanto participantes podem entrar nas salas sem necessidade de cadastro.

## Stack Tecnológica

### Frontend
- **Next.js 15** (App Router)
- **Material UI (MUI)** v5 ou superior
- **TypeScript**
- **React 18+**

### Backend
- **Next.js API Routes**
- **Prisma ORM**
- **NextAuth.js** para autenticação
- **Supabase** (PostgreSQL free tier)

### Real-time
- **Socket.io** ou **Pusher** ou **WebSockets nativos** para sincronização em tempo real

## Estrutura do Banco de Dados (Prisma Schema)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  accounts      Account[]
  sessions      Session[]
  rooms         Room[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model Room {
  id          String   @id @default(cuid())
  name        String
  password    String
  createdById String
  createdBy   User     @relation(fields: [createdById], references: [id], onDelete: Cascade)
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  stories     Story[]
}

model Story {
  id          String   @id @default(cuid())
  roomId      String
  room        Room     @relation(fields: [roomId], references: [id], onDelete: Cascade)
  title       String
  description String?
  isRevealed  Boolean  @default(false)
  finalEstimate String?
  createdAt   DateTime @default(now())
  
  votes       Vote[]
  
  @@index([roomId])
}

model Vote {
  id            String   @id @default(cuid())
  storyId       String
  story         Story    @relation(fields: [storyId], references: [id], onDelete: Cascade)
  participantName String
  value         String
  createdAt     DateTime @default(now())
  
  @@index([storyId])
  @@unique([storyId, participantName])
}
```

## Arquitetura de Pastas (Next.js 15 App Router)

```
planning-poker/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx (Home)
│   │   ├── auth/
│   │   │   ├── signin/
│   │   │   │   └── page.tsx
│   │   │   └── signup/
│   │   │       └── page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx (Lista de salas do usuário)
│   │   │   └── layout.tsx
│   │   ├── room/
│   │   │   ├── create/
│   │   │   │   └── page.tsx
│   │   │   └── [roomId]/
│   │   │       ├── page.tsx (Sala de planning)
│   │   │       └── join/
│   │   │           └── page.tsx (Join room como participante)
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts
│   │   │   ├── rooms/
│   │   │   │   ├── route.ts (GET, POST)
│   │   │   │   └── [roomId]/
│   │   │   │       ├── route.ts (GET, PUT, DELETE)
│   │   │   │       ├── join/
│   │   │   │       │   └── route.ts (POST - validar senha)
│   │   │   │       ├── stories/
│   │   │   │       │   └── route.ts (GET, POST)
│   │   │   │       └── votes/
│   │   │   │           └── route.ts (POST, GET)
│   │   │   └── socket/
│   │   │       └── route.ts
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   ├── room/
│   │   │   ├── RoomCard.tsx
│   │   │   ├── CreateRoomDialog.tsx
│   │   │   ├── JoinRoomForm.tsx
│   │   │   ├── PlanningBoard.tsx
│   │   │   ├── StoryCard.tsx
│   │   │   ├── VotingCards.tsx
│   │   │   ├── ParticipantsList.tsx
│   │   │   └── ResultsDisplay.tsx
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── ui/
│   │       └── LoadingSpinner.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts (NextAuth config)
│   │   └── socket.ts (Socket.io config)
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── constants.ts (Fibonacci cards values)
│       └── validators.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
├── .env.local
├── next.config.js
├── tsconfig.json
└── package.json
```

## Fluxos Principais

### 1. Fluxo do Criador (Usuário Autenticado)

#### 1.1 Home Page (`/`)
```tsx
- Dois botões principais:
  - "Criar Conta" → redireciona para /auth/signup
  - "Entrar" → redireciona para /auth/signin
- Se já autenticado, redirecionar para /dashboard
```

#### 1.2 Signup (`/auth/signup`)
```tsx
- Formulário com:
  - Nome
  - Email
  - Senha
  - Confirmar Senha
- Usar NextAuth credentials provider
- Hash de senha com bcrypt
- Após registro, fazer login automático
```

#### 1.3 Signin (`/auth/signin`)
```tsx
- Formulário com:
  - Email
  - Senha
- Usar NextAuth signIn()
- Redirecionar para /dashboard após login
```

#### 1.4 Dashboard (`/dashboard`)
```tsx
- Protegido com middleware NextAuth
- Mostrar lista de salas criadas pelo usuário
- Card para cada sala com:
  - Nome da sala
  - Data de criação
  - Status (ativa/inativa)
  - Botão "Entrar"
  - Botão "Copiar Link"
  - Botão "Excluir"
- Botão flutuante (FAB) "Nova Sala"
```

#### 1.5 Criar Sala (`/room/create`)
```tsx
- Dialog/Modal com formulário:
  - Nome da sala
  - Senha da sala (campo password)
  - Confirmar senha
- Criar sala no banco
- Redirecionar para /room/[roomId] após criação
```

#### 1.6 Sala de Planning (`/room/[roomId]`)
```tsx
- Interface principal de planning poker
- Verificar se usuário é criador (pode gerenciar) ou participante
- Componentes principais:
  - Header com nome da sala e botão "Copiar Link"
  - Lista de participantes online
  - História atual sendo votada
  - Cards de votação (Fibonacci: 0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, ?, café)
  - Botão "Revelar Votos" (apenas criador)
  - Botão "Nova Votação"
  - Histórico de histórias votadas
```

### 2. Fluxo do Participante (Sem Cadastro)

#### 2.1 Acesso via Link (`/room/[roomId]/join`)
```tsx
- Formulário de entrada:
  - Nome do participante
  - Senha da sala
- Validar senha via API
- Salvar nome em sessionStorage/localStorage
- Redirecionar para /room/[roomId]
```

#### 2.2 Participação na Sala (`/room/[roomId]`)
```tsx
- Mesma interface do criador, mas com permissões limitadas:
  - Pode votar
  - Pode ver participantes
  - NÃO pode revelar votos
  - NÃO pode criar novas histórias
  - NÃO pode finalizar estimativa
```

## Implementação de Real-time

### Opção 1: Socket.io
```typescript
// lib/socket.ts
import { Server as SocketIOServer } from 'socket.io';
import { Server as NetServer } from 'http';

export const initSocket = (server: NetServer) => {
  const io = new SocketIOServer(server, {
    path: '/api/socket',
    cors: {
      origin: process.env.NEXTAUTH_URL,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    socket.on('join-room', (roomId: string, participantName: string) => {
      socket.join(roomId);
      io.to(roomId).emit('participant-joined', participantName);
    });

    socket.on('vote-cast', (roomId: string, vote: any) => {
      io.to(roomId).emit('vote-update', vote);
    });

    socket.on('reveal-votes', (roomId: string) => {
      io.to(roomId).emit('votes-revealed');
    });

    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);
    });
  });

  return io;
};
```

### Opção 2: Pusher (mais simples para deploy)
```typescript
// lib/pusher.ts
import Pusher from 'pusher';
import PusherClient from 'pusher-js';

export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true
});

export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!
});
```

## Componentes Principais

### VotingCards.tsx
```tsx
import { Card, CardContent, Grid } from '@mui/material';

const FIBONACCI_VALUES = ['0', '1', '2', '3', '5', '8', '13', '21', '34', '55', '89', '?', '☕'];

export function VotingCards({ onVote, selectedValue, disabled }) {
  return (
    <Grid container spacing={2}>
      {FIBONACCI_VALUES.map((value) => (
        <Grid item xs={6} sm={4} md={2} key={value}>
          <Card
            onClick={() => !disabled && onVote(value)}
            sx={{
              cursor: disabled ? 'not-allowed' : 'pointer',
              backgroundColor: selectedValue === value ? 'primary.main' : 'background.paper',
              color: selectedValue === value ? 'primary.contrastText' : 'text.primary',
              '&:hover': {
                backgroundColor: disabled ? undefined : 'action.hover'
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', fontSize: '2rem' }}>
              {value}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
```

### ParticipantsList.tsx
```tsx
import { List, ListItem, ListItemText, ListItemIcon, Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';

export function ParticipantsList({ participants, votes, isRevealed }) {
  return (
    <List>
      {participants.map((participant) => {
        const hasVoted = votes.some(v => v.participantName === participant.name);
        const vote = votes.find(v => v.participantName === participant.name);
        
        return (
          <ListItem key={participant.name}>
            <ListItemIcon>
              {hasVoted ? (
                <CheckCircleIcon color="success" />
              ) : (
                <PendingIcon color="disabled" />
              )}
            </ListItemIcon>
            <ListItemText primary={participant.name} />
            {isRevealed && vote && (
              <Chip label={vote.value} color="primary" />
            )}
          </ListItem>
        );
      })}
    </List>
  );
}
```

### ResultsDisplay.tsx
```tsx
import { Paper, Typography, Box } from '@mui/material';

export function ResultsDisplay({ votes }) {
  if (!votes || votes.length === 0) return null;

  const numericVotes = votes
    .filter(v => !isNaN(Number(v.value)))
    .map(v => Number(v.value));

  if (numericVotes.length === 0) return null;

  const average = numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length;
  const max = Math.max(...numericVotes);
  const min = Math.min(...numericVotes);

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Resultados
      </Typography>
      <Box display="flex" gap={4}>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Média
          </Typography>
          <Typography variant="h4">
            {average.toFixed(1)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Mínimo
          </Typography>
          <Typography variant="h4">
            {min}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Máximo
          </Typography>
          <Typography variant="h4">
            {max}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
```

## APIs Principais

### POST `/api/rooms`
```typescript
// Criar nova sala
// Body: { name: string, password: string }
// Auth: Required
// Returns: { id, name, createdAt, shareLink }
```

### POST `/api/rooms/[roomId]/join`
```typescript
// Validar senha e permitir entrada
// Body: { password: string, participantName: string }
// Auth: Not required
// Returns: { success: boolean, token?: string }
```

### POST `/api/rooms/[roomId]/stories`
```typescript
// Criar nova história para votar
// Body: { title: string, description?: string }
// Auth: Required (apenas criador)
// Returns: Story
```

### POST `/api/rooms/[roomId]/votes`
```typescript
// Registrar voto
// Body: { storyId: string, participantName: string, value: string }
// Auth: Not required
// Returns: Vote
```

### POST `/api/rooms/[roomId]/reveal`
```typescript
// Revelar todos os votos
// Body: { storyId: string }
// Auth: Required (apenas criador)
// Returns: { success: boolean }
```

## Variáveis de Ambiente (.env.local)

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Pusher (ou Socket.io)
PUSHER_APP_ID=""
PUSHER_KEY=""
PUSHER_SECRET=""
PUSHER_CLUSTER=""
NEXT_PUBLIC_PUSHER_KEY=""
NEXT_PUBLIC_PUSHER_CLUSTER=""

# Supabase
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
```

## Scripts de Instalação

```bash
# Criar projeto Next.js
npx create-next-app@latest planning-poker --typescript --tailwind --app

# Instalar dependências
cd planning-poker
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material
npm install prisma @prisma/client
npm install next-auth @next-auth/prisma-adapter
npm install bcrypt
npm install socket.io socket.io-client
# OU
npm install pusher pusher-js

# Instalar dev dependencies
npm install -D @types/bcrypt

# Inicializar Prisma
npx prisma init
```

## Passos de Implementação

### Fase 1: Setup Inicial
1. Criar projeto Next.js 15
2. Configurar Prisma com Supabase
3. Configurar NextAuth
4. Criar schema do banco e rodar migrations
5. Configurar Material UI theme

### Fase 2: Autenticação
1. Criar páginas de login e registro
2. Implementar API routes de autenticação
3. Criar middleware de proteção de rotas
4. Implementar dashboard

### Fase 3: Gerenciamento de Salas
1. Criar página de criação de salas
2. Implementar API de salas (CRUD)
3. Adicionar lista de salas no dashboard
4. Implementar validação de senha

### Fase 4: Planning Poker
1. Criar interface da sala de planning
2. Implementar componente de cards de votação
3. Criar sistema de histórias
4. Implementar lista de participantes

### Fase 5: Real-time
1. Configurar Socket.io ou Pusher
2. Implementar eventos de entrada/saída
3. Sincronizar votos em tempo real
4. Implementar revelação de votos

### Fase 6: Finalizações
1. Adicionar feedback visual (loading, toasts)
2. Implementar histórico de votações
3. Adicionar estatísticas de votação
4. Testes e ajustes de UX
5. Deploy

## Recursos Adicionais

### Cards Personalizados
- Permitir criador escolher entre diferentes sequências (Fibonacci, Potências de 2, T-shirt sizes)

### Histórico
- Salvar todas as votações com timestamps
- Permitir exportar resultados em CSV

### Timer
- Adicionar timer opcional para limitar tempo de discussão

### Modo Observador
- Permitir pessoas entrarem apenas para observar sem votar

## Melhorias Futuras
- Integração com Jira/Linear
- Temas customizáveis
- Estatísticas avançadas
- Modo offline com sincronização
- Aplicativo mobile
