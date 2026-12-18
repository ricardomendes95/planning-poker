'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Fab from '@mui/material/Fab'
import AddIcon from '@mui/icons-material/Add'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { RoomCard } from '@/components/room/RoomCard'
import { CreateRoomDialog } from '@/components/room/CreateRoomDialog'

interface Room {
  id: string
  name: string
  isActive: boolean
  createdAt: string
  _count?: {
    stories: number
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')

  useEffect(() => {
    if (status === 'authenticated') {
      loadRooms()
    }
  }, [status])

  const loadRooms = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/rooms')

      if (!response.ok) {
        throw new Error('Erro ao carregar salas')
      }

      const data = await response.json()
      setRooms(data.rooms || [])
      setError('')
    } catch (err) {
      setError('Erro ao carregar suas salas')
    } finally {
      setLoading(false)
    }
  }

  const handleEnterRoom = (roomId: string) => {
    router.push(`/room/${roomId}`)
  }

  const handleCopyLink = (roomId: string) => {
    const link = `${window.location.origin}/room/${roomId}/join`
    navigator.clipboard.writeText(link)
    setSnackbarMessage('Link copiado!')
    setTimeout(() => setSnackbarMessage(''), 3000)
  }

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta sala?')) {
      return
    }

    try {
      const response = await fetch(`/api/rooms/${roomId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Erro ao excluir sala')
      }

      setSnackbarMessage('Sala excluída com sucesso')
      setTimeout(() => setSnackbarMessage(''), 3000)
      loadRooms()
    } catch (err) {
      alert('Erro ao excluir sala. Tente novamente.')
    }
  }

  if (status === 'loading' || loading) {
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

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <Navbar />

      <Container
        component="main"
        maxWidth="lg"
        sx={{
          flex: 1,
          py: 4,
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Minhas Salas
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Bem-vindo, {session?.user?.email}!
        </Typography>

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

        {rooms.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Você ainda não tem salas
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Clique no botão + para criar sua primeira sala de planning poker
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {rooms.map((room) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={room.id}>
                <RoomCard
                  room={room}
                  onEnter={handleEnterRoom}
                  onCopyLink={handleCopyLink}
                  onDelete={handleDeleteRoom}
                />
              </Grid>
            ))}
          </Grid>
        )}

        <Fab
          color="primary"
          aria-label="criar sala"
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
          }}
          onClick={() => setCreateDialogOpen(true)}
        >
          <AddIcon />
        </Fab>
      </Container>

      <Footer />

      <CreateRoomDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onRoomCreated={loadRooms}
      />
    </Box>
  )
}
