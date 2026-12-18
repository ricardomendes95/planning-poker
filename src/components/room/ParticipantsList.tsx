'use client'

import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import Chip from '@mui/material/Chip'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import PendingIcon from '@mui/icons-material/Pending'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

interface Vote {
  participantName: string
  value: string
}

interface ParticipantsListProps {
  participants: string[]
  votes: Vote[]
  isRevealed: boolean
}

export function ParticipantsList({
  participants,
  votes,
  isRevealed,
}: ParticipantsListProps) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Participantes ({participants.length})
      </Typography>

      <List>
        {participants.map((participantName) => {
          const vote = votes.find((v) => v.participantName === participantName)
          const hasVoted = !!vote

          return (
            <ListItem
              key={participantName}
              secondaryAction={
                isRevealed && vote ? (
                  <Chip label={vote.value} color="primary" />
                ) : null
              }
            >
              <ListItemIcon>
                {hasVoted ? (
                  <CheckCircleIcon color="success" />
                ) : (
                  <PendingIcon color="disabled" />
                )}
              </ListItemIcon>
              <ListItemText
                primary={participantName}
                secondary={
                  !isRevealed && hasVoted
                    ? 'Votou'
                    : !isRevealed && !hasVoted
                    ? 'Aguardando...'
                    : null
                }
              />
            </ListItem>
          )
        })}
      </List>

      {participants.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Nenhum participante na sala ainda
          </Typography>
        </Box>
      )}
    </Paper>
  )
}
