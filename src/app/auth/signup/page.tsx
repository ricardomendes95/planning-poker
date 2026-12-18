'use client'

import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Link from 'next/link'
import MuiLink from '@mui/material/Link'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export default function SignUpPage() {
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
            Criar Conta
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Crie sua conta para gerenciar salas de planning poker
          </Typography>

          <RegisterForm />

          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2">
              Já tem uma conta?{' '}
              <MuiLink component={Link} href="/auth/signin" underline="hover">
                Entrar
              </MuiLink>
            </Typography>
          </Box>
        </Paper>
      </Container>

      <Footer />
    </Box>
  )
}
