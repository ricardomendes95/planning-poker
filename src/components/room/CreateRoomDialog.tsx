'use client'

import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

interface CreateRoomDialogProps {
  open: boolean
  onClose: () => void
  onRoomCreated: () => void
}

export function CreateRoomDialog({
  open,
  onClose,
  onRoomCreated,
}: CreateRoomDialogProps) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    // Validações
    if (!name.trim()) {
      setError('Nome da sala é obrigatório')
      return
    }

    if (password.length < 4) {
      setError('A senha deve ter no mínimo 4 caracteres')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Erro ao criar sala')
        setLoading(false)
        return
      }

      // Limpar formulário
      setName('')
      setPassword('')
      setConfirmPassword('')
      setLoading(false)
      onRoomCreated()
      onClose()
    } catch (err) {
      setError('Erro ao criar sala. Tente novamente.')
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setName('')
      setPassword('')
      setConfirmPassword('')
      setError('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Nova Sala de Planning Poker</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            autoFocus
            margin="normal"
            label="Nome da Sala"
            type="text"
            fullWidth
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            helperText="Escolha um nome para identificar sua sala"
          />

          <TextField
            margin="normal"
            label="Senha da Sala"
            type="password"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            helperText="Participantes precisarão desta senha para entrar"
          />

          <TextField
            margin="normal"
            label="Confirmar Senha"
            type="password"
            fullWidth
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : 'Criar Sala'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
