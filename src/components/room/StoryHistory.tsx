'use client'

import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material'

interface Vote {
  id?: string
  participantName: string
  value: string
  storyId?: string
  createdAt?: Date
}

interface Story {
  id: string
  title: string
  description?: string | null
  isRevealed: boolean
  finalEstimate?: string | null
  roomId: string
  createdAt: Date
  votes: Vote[]
}

interface StoryHistoryProps {
  stories: Story[]
}

export default function StoryHistory({ stories }: StoryHistoryProps) {
  // Stories já vêm filtradas (reveladas e excluindo a atual)
  if (stories.length === 0) {
    return null
  }

  // Get all unique participants across all stories
  const getAllParticipants = (storyVotes: Vote[]) => {
    return storyVotes.map(v => v.participantName)
  }

  // Calculate statistics for revealed votes
  const calculateStats = (votes: Vote[]) => {
    const numericVotes = votes
      .map(v => v.value)
      .filter(v => v !== '?' && v !== '☕')
      .map(v => parseFloat(v))

    if (numericVotes.length === 0) {
      return { avg: 'N/A', min: 'N/A', max: 'N/A' }
    }

    const avg = (numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length).toFixed(1)
    const min = Math.min(...numericVotes)
    const max = Math.max(...numericVotes)

    return { avg, min, max }
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Histórico de Votações
      </Typography>

      {stories.map((story) => {
        const stats = calculateStats(story.votes)
        const participants = getAllParticipants(story.votes)

        return (
          <Card key={story.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box>
                  <Typography variant="h6" gutterBottom>
                    {story.title}
                  </Typography>
                  {story.description && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {story.description}
                    </Typography>
                  )}
                </Box>
                {story.finalEstimate && (
                  <Chip
                    label={`Estimativa Final: ${story.finalEstimate}`}
                    color="primary"
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Participante</strong></TableCell>
                      <TableCell align="center"><strong>Voto</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {story.votes.map((vote) => (
                      <TableRow key={vote.id}>
                        <TableCell>{vote.participantName}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={vote.value}
                            size="small"
                            color={vote.value === '?' || vote.value === '☕' ? 'default' : 'primary'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  <strong>Média:</strong> {stats.avg}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Mínimo:</strong> {stats.min}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Máximo:</strong> {stats.max}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Total de votos:</strong> {story.votes.length}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )
      })}
    </Box>
  )
}
