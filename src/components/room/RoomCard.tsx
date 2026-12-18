'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DeleteIcon from '@mui/icons-material/Delete'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface RoomCardProps {
  room: {
    id: string
    name: string
    isActive: boolean
    createdAt: string
    _count?: {
      stories: number
    }
  }
  onEnter: (roomId: string) => void
  onCopyLink: (roomId: string) => void
  onDelete: (roomId: string) => void
}

export function RoomCard({ room, onEnter, onCopyLink, onDelete }: RoomCardProps) {
  const createdDate = new Date(room.createdAt)

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {room.name}
          </Typography>
          <Chip
            label={room.isActive ? 'Ativa' : 'Inativa'}
            color={room.isActive ? 'success' : 'default'}
            size="small"
          />
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Criada em {format(createdDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </Typography>

        {room._count && (
          <Typography variant="body2" color="text.secondary">
            {room._count.stories} {room._count.stories === 1 ? 'história' : 'histórias'}
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ justifyContent: 'space-between' }}>
        <Box>
          <Button size="small" onClick={() => onEnter(room.id)}>
            Entrar
          </Button>
          <IconButton
            size="small"
            onClick={() => onCopyLink(room.id)}
            title="Copiar link"
          >
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Box>
        <IconButton
          size="small"
          color="error"
          onClick={() => onDelete(room.id)}
          title="Excluir sala"
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  )
}
