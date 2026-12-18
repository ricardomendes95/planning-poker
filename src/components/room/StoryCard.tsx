'use client'

import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'

interface StoryCardProps {
  story: {
    id: string
    title: string
    description?: string | null
    isRevealed: boolean
    finalEstimate?: string | null
  }
}

export function StoryCard({ story }: StoryCardProps) {
  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Typography variant="h5" component="h2">
          {story.title}
        </Typography>
        {story.finalEstimate && (
          <Chip
            label={`Estimativa: ${story.finalEstimate}`}
            color="success"
            sx={{ ml: 2 }}
          />
        )}
      </Box>

      {story.description && (
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          {story.description}
        </Typography>
      )}

      <Box sx={{ display: 'flex', gap: 1 }}>
        <Chip
          label={story.isRevealed ? 'Votos Revelados' : 'Votação em andamento'}
          color={story.isRevealed ? 'info' : 'warning'}
          size="small"
        />
      </Box>
    </Paper>
  )
}
