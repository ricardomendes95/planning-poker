'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'
import RefreshIcon from '@mui/icons-material/Refresh'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { VotingCards } from '@/components/room/VotingCards'
import { ParticipantsList } from '@/components/room/ParticipantsList'
import { ResultsDisplay } from '@/components/room/ResultsDisplay'
import { StoryCard } from '@/components/room/StoryCard'
import StoryHistory from '@/components/room/StoryHistory'
import { FibonacciValue } from '@/utils/constants'
import { useRoomPolling } from '@/hooks/useRoomPolling'

interface Story {
  id: string
  title: string
  description?: string | null
  isRevealed: boolean
  finalEstimate?: string | null
  roomId: string
  createdAt: Date
  votes: Array<{
    id?: string
    participantName: string
    value: string
    storyId?: string
    createdAt?: Date
  }>
}

interface Room {
  id: string
  name: string
  createdBy: {
    id: string
    name?: string | null
    email: string
  }
  stories: Story[]
}

export default function RoomPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const roomId = params.roomId as string

  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [participantName, setParticipantName] = useState('')
  const [currentStory, setCurrentStory] = useState<Story | null>(null)
  const [myVote, setMyVote] = useState<string | null>(null)
  const [createStoryOpen, setCreateStoryOpen] = useState(false)
  const [newStoryTitle, setNewStoryTitle] = useState('')
  const [newStoryDescription, setNewStoryDescription] = useState('')
  const [snackbarMessage, setSnackbarMessage] = useState('')

  const isCreator = session?.user?.id === room?.createdBy.id

  // Definir participantName PRIMEIRO
  useEffect(() => {
    const savedName = localStorage.getItem(`room_${roomId}_participant`)
    if (savedName) {
      console.log('Participante do localStorage:', savedName)
      setParticipantName(savedName)
    } else if (session?.user?.email) {
      console.log('Participante do session:', session.user.email)
      setParticipantName(session.user.email)
    }
  }, [roomId, session])

  // Carregar sala DEPOIS que participantName for definido
  const loadRoom = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/rooms/${roomId}`)

      if (!response.ok) {
        throw new Error('Erro ao carregar sala')
      }

      const data = await response.json()
      setRoom(data.room)

      // Definir história atual
      if (data.room.stories.length > 0) {
        const activeStory =
          data.room.stories.find((s: Story) => !s.isRevealed) ||
          data.room.stories[0]
        setCurrentStory(activeStory)

        // Recuperar voto do participante se existir
        console.log('Buscando voto de:', participantName)
        console.log('Votos disponíveis:', activeStory.votes.map((v: any) => v.participantName))
        const existingVote = activeStory.votes.find(
          (v: any) => v.participantName === participantName
        )
        console.log('Voto encontrado:', existingVote)
        setMyVote(existingVote?.value || null)
      } else {
        setCurrentStory(null)
        setMyVote(null)
      }

      setError('')
    } catch (err) {
      console.error('Erro ao carregar sala:', err)
      setError('Erro ao carregar sala')
    } finally {
      setLoading(false)
    }
  }, [roomId, participantName])

  // Carregar sala quando participantName estiver disponível
  useEffect(() => {
    if (participantName) {
      console.log('Carregando sala para participante:', participantName)
      loadRoom()
    }
  }, [participantName, loadRoom])

  // Polling - Atualizar sala automaticamente a cada 3 segundos
  const { isPolling } = useRoomPolling({
    roomId,
    enabled: !!participantName && !!room,
    onUpdate: loadRoom,
    interval: 3000,
  })

  const handleVote = async (value: FibonacciValue) => {
    if (!currentStory || !participantName) {
      console.error('Não pode votar:', { currentStory, participantName })
      return
    }

    console.log('Votando:', { participantName, value })

    // Atualização otimista do estado local
    setMyVote(value)

    // Atualizar votos localmente
    setCurrentStory(prev => {
      if (!prev) return prev
      const existingVoteIndex = prev.votes.findIndex(v => v.participantName === participantName)
      const newVotes = [...prev.votes]

      if (existingVoteIndex >= 0) {
        newVotes[existingVoteIndex] = { participantName, value }
      } else {
        newVotes.push({ participantName, value })
      }

      return { ...prev, votes: newVotes }
    })

    setSnackbarMessage('Voto registrado!')
    setTimeout(() => setSnackbarMessage(''), 3000)

    try {
      const response = await fetch(`/api/rooms/${roomId}/votes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          storyId: currentStory.id,
          participantName,
          value,
        }),
      })

      if (!response.ok) {
        throw new Error('Erro ao registrar voto')
      }

      console.log('Voto registrado com sucesso')

      // O polling irá atualizar automaticamente para todos os participantes
    } catch (err) {
      console.error('Erro ao registrar voto:', err)
      // Reverter em caso de erro
      setMyVote(null)
      alert('Erro ao registrar voto')
    }
  }

  const handleRevealVotes = async () => {
    if (!currentStory) return

    console.log('Revelando votos para história:', currentStory.id)

    try {
      const response = await fetch(`/api/stories/${currentStory.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isRevealed: true,
        }),
      })

      if (!response.ok) {
        throw new Error('Erro ao revelar votos')
      }

      console.log('Votos revelados')

      // Recarregar localmente e o polling irá atualizar para todos
      loadRoom()
    } catch (err) {
      console.error('Erro ao revelar votos:', err)
      alert('Erro ao revelar votos')
    }
  }

  const handleResetVotes = async () => {
    if (!currentStory) return

    if (!confirm('Tem certeza que deseja resetar todos os votos e permitir uma nova votação? Esta ação não pode ser desfeita.')) {
      return
    }

    console.log('Resetando votos para história:', currentStory.id)

    try {
      const response = await fetch(`/api/rooms/${roomId}/votes?storyId=${currentStory.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao resetar votos')
      }

      console.log('Votos resetados, emitindo evento Socket.io...')

      // Limpar voto local e marcar como não revelado
      setMyVote(null)

      // Atualizar estado local
      setCurrentStory(prev => {
        if (!prev) return prev
        return {
          ...prev,
          votes: [],
          isRevealed: false,
          finalEstimate: null
        }
      })

      setSnackbarMessage('Votos resetados! Você pode votar novamente.')
      setTimeout(() => setSnackbarMessage(''), 3000)

      // Recarregar localmente e o polling irá atualizar para todos
      loadRoom()
    } catch (err) {
      console.error('Erro ao resetar votos:', err)
      alert(err instanceof Error ? err.message : 'Erro ao resetar votos')
    }
  }

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch(`/api/rooms/${roomId}/stories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newStoryTitle.trim(),
          description: newStoryDescription.trim() || null,
        }),
      })

      if (!response.ok) {
        throw new Error('Erro ao criar história')
      }

      const data = await response.json()

      // Atualizar estado local
      setCurrentStory(data.story)
      setMyVote(null)
      setNewStoryTitle('')
      setNewStoryDescription('')
      setCreateStoryOpen(false)
      setSnackbarMessage('História criada!')
      setTimeout(() => setSnackbarMessage(''), 3000)

      // O polling irá atualizar para todos os participantes
      loadRoom()
    } catch (err) {
      alert('Erro ao criar história')
    }
  }

  const handleCopyLink = () => {
    const link = `${window.location.origin}/room/${roomId}/join`
    navigator.clipboard.writeText(link)
    setSnackbarMessage('Link copiado!')
    setTimeout(() => setSnackbarMessage(''), 3000)
  }

  // Obter todos os participantes únicos da sala (de todas as histórias)
  const participants = room
    ? Array.from(
        new Set(
          room.stories.flatMap((story) =>
            story.votes.map((v) => v.participantName)
          )
        )
      )
    : []

  if (loading && !room) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (!room) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }}
      >
        <Navbar />
        <Container maxWidth="sm" sx={{ flex: 1, py: 8, textAlign: 'center' }}>
          <Typography variant="h5" color="error">
            Sala não encontrada
          </Typography>
          <Button onClick={() => router.push('/dashboard')} sx={{ mt: 2 }}>
            Voltar ao Dashboard
          </Button>
        </Container>
        <Footer />
      </Box>
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <Navbar />

      <Container component="main" maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h4" component="h1">
              {room.name}
            </Typography>
            {isPolling && (
              <Chip label="Atualização automática" color="success" size="small" />
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyLink}
              variant="outlined"
            >
              Copiar Link
            </Button>
            <Button
              startIcon={<RefreshIcon />}
              onClick={loadRoom}
              variant="outlined"
            >
              Atualizar
            </Button>
            {isCreator && (
              <Button
                variant="contained"
                onClick={() => setCreateStoryOpen(true)}
              >
                Nova História
              </Button>
            )}
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {snackbarMessage && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {snackbarMessage}
          </Alert>
        )}

        {/* Current Story */}
        {currentStory ? (
          <Box sx={{ mb: 4 }}>
            <StoryCard story={currentStory} />

            {/* Voting Cards */}
            {!currentStory.isRevealed && (
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Escolha sua estimativa:
                </Typography>
                <VotingCards
                  onVote={handleVote}
                  selectedValue={myVote}
                  disabled={false}
                />
              </Box>
            )}

            {/* Results */}
            {currentStory.isRevealed && (
              <>
                <ResultsDisplay votes={currentStory.votes} />

                {/* Reset Button - After Reveal */}
                {isCreator && (
                  <Box sx={{ mt: 3, textAlign: 'center' }}>
                    <Button
                      variant="outlined"
                      color="warning"
                      size="large"
                      onClick={handleResetVotes}
                    >
                      Resetar Votação
                    </Button>
                  </Box>
                )}
              </>
            )}

            {/* Reveal Button */}
            {isCreator && !currentStory.isRevealed && (
              <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={handleRevealVotes}
                  disabled={currentStory.votes.length === 0}
                >
                  Revelar Votos
                </Button>
              </Box>
            )}
          </Box>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center', mb: 4 }}>
            <Typography variant="h6" color="text.secondary">
              Nenhuma história criada ainda
            </Typography>
            {isCreator && (
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => setCreateStoryOpen(true)}
              >
                Criar Primeira História
              </Button>
            )}
          </Paper>
        )}

        {/* Participants List */}
        {currentStory && (
          <ParticipantsList
            participants={participants}
            votes={currentStory.votes}
            isRevealed={currentStory.isRevealed}
          />
        )}

        {/* Story History */}
        {room.stories && room.stories.length > 0 && (
          <StoryHistory
            stories={room.stories.filter(
              (story) => story.id !== currentStory?.id && story.isRevealed
            )}
          />
        )}
      </Container>

      <Footer />

      {/* Create Story Dialog */}
      <Dialog
        open={createStoryOpen}
        onClose={() => setCreateStoryOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleCreateStory}>
          <DialogTitle>Nova História</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="normal"
              label="Título"
              fullWidth
              required
              value={newStoryTitle}
              onChange={(e) => setNewStoryTitle(e.target.value)}
            />
            <TextField
              margin="normal"
              label="Descrição (opcional)"
              fullWidth
              multiline
              rows={3}
              value={newStoryDescription}
              onChange={(e) => setNewStoryDescription(e.target.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateStoryOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Criar
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
