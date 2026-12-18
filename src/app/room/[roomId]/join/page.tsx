'use client'

import { useParams } from 'next/navigation'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { JoinRoomForm } from '@/components/room/JoinRoomForm'

export default function JoinRoomPage() {
  const params = useParams()
  const roomId = params.roomId as string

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
        maxWidth="xs"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          py: 8,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography component="h1" variant="h4" gutterBottom>
            Entrar na Sala
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Digite seu nome e a senha da sala para participar
          </Typography>

          <JoinRoomForm roomId={roomId} />
        </Paper>
      </Container>

      <Footer />
    </Box>
  )
}
