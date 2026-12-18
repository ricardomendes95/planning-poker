'use client'

import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'

export function Navbar() {
  const { data: session } = useSession()

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          href="/"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 700,
          }}
        >
          Planning Poker
        </Typography>

        <Box sx={{ display: 'flex', gap: 2 }}>
          {session ? (
            <>
              <Typography
                sx={{ display: 'flex', alignItems: 'center', mr: 2 }}
              >
                {session.user?.email}
              </Typography>
              <Button color="inherit" component={Link} href="/dashboard">
                Dashboard
              </Button>
              <Button color="inherit" onClick={() => signOut()}>
                Sair
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={Link} href="/auth/signin">
                Entrar
              </Button>
              <Button
                variant="outlined"
                sx={{ color: 'white', borderColor: 'white' }}
                component={Link}
                href="/auth/signup"
              >
                Criar Conta
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  )
}
