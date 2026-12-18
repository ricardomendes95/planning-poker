'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

interface JoinRoomFormProps {
  roomId: string
}

export function JoinRoomForm({ roomId }: JoinRoomFormProps) {
  const router = useRouter()
  const [participantName, setParticipantName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`/api/rooms/${roomId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          password,
          participantName: participantName.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Erro ao entrar na sala')
        setLoading(false)
        return
      }

      // Salvar nome do participante no localStorage
      localStorage.setItem(`room_${roomId}_participant`, participantName.trim())

      // Redirecionar para a sala
      router.push(`/room/${roomId}`)
    } catch (err) {
      setError('Erro ao entrar na sala. Tente novamente.')
      setLoading(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TextField
        margin="normal"
        required
        fullWidth
        id="participantName"
        label="Seu Nome"
        name="participantName"
        autoComplete="name"
        autoFocus
        value={participantName}
        onChange={(e) => setParticipantName(e.target.value)}
        disabled={loading}
        helperText="Como você quer ser identificado na sala"
      />

      <TextField
        margin="normal"
        required
        fullWidth
        name="password"
        label="Senha da Sala"
        type="password"
        id="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
        helperText="Digite a senha fornecida pelo criador da sala"
      />

      <Button
        type="submit"
        fullWidth
        variant="contained"
        sx={{ mt: 3, mb: 2 }}
        disabled={loading}
      >
        {loading ? <CircularProgress size={24} /> : 'Entrar na Sala'}
      </Button>
    </Box>
  )
}
