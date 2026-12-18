'use client'

import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'

interface Vote {
  participantName: string
  value: string
}

interface ResultsDisplayProps {
  votes: Vote[]
}

export function ResultsDisplay({ votes }: ResultsDisplayProps) {
  if (!votes || votes.length === 0) {
    return null
  }

  // Filtrar apenas votos numéricos
  const numericVotes = votes
    .filter((v) => !isNaN(Number(v.value)))
    .map((v) => Number(v.value))

  if (numericVotes.length === 0) {
    return (
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Resultados
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Nenhum voto numérico para calcular estatísticas
        </Typography>
      </Paper>
    )
  }

  // Calcular estatísticas
  const average =
    numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length
  const max = Math.max(...numericVotes)
  const min = Math.min(...numericVotes)

  // Contar distribuição de votos
  const distribution = votes.reduce((acc, vote) => {
    acc[vote.value] = (acc[vote.value] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Encontrar moda (valor mais votado)
  const mode = Object.entries(distribution).sort(
    ([, a], [, b]) => b - a
  )[0]?.[0]

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        Estatísticas
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Média
            </Typography>
            <Typography variant="h4" color="primary">
              {average.toFixed(1)}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Mínimo
            </Typography>
            <Typography variant="h4" color="success.main">
              {min}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Máximo
            </Typography>
            <Typography variant="h4" color="error.main">
              {max}
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Mais votado
            </Typography>
            <Typography variant="h4">
              {mode} ({distribution[mode]}x)
            </Typography>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          Distribuição de votos:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {Object.entries(distribution)
            .sort(([a], [b]) => {
              const numA = Number(a)
              const numB = Number(b)
              if (!isNaN(numA) && !isNaN(numB)) {
                return numA - numB
              }
              return a.localeCompare(b)
            })
            .map(([value, count]) => (
              <Typography
                key={value}
                variant="body2"
                sx={{
                  px: 1.5,
                  py: 0.5,
                  backgroundColor: 'action.selected',
                  borderRadius: 1,
                }}
              >
                <strong>{value}</strong>: {count}
              </Typography>
            ))}
        </Box>
      </Box>
    </Paper>
  )
}
