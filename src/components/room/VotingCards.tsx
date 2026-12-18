'use client'

import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { FIBONACCI_VALUES, FibonacciValue } from '@/utils/constants'

interface VotingCardsProps {
  onVote: (value: FibonacciValue) => void
  selectedValue?: string | null
  disabled?: boolean
}

export function VotingCards({
  onVote,
  selectedValue,
  disabled = false,
}: VotingCardsProps) {
  return (
    <Grid container spacing={2}>
      {FIBONACCI_VALUES.map((value) => {
        const isSelected = selectedValue === value

        return (
          <Grid size={{ xs: 4, sm: 3, md: 2 }} key={value}>
            <Card
              onClick={() => !disabled && onVote(value)}
              sx={{
                cursor: disabled ? 'not-allowed' : 'pointer',
                backgroundColor: isSelected
                  ? 'primary.main'
                  : 'background.paper',
                color: isSelected ? 'primary.contrastText' : 'text.primary',
                opacity: disabled ? 0.6 : 1,
                transition: 'all 0.2s',
                '&:hover': {
                  backgroundColor: disabled
                    ? undefined
                    : isSelected
                    ? 'primary.dark'
                    : 'action.hover',
                  transform: disabled ? undefined : 'translateY(-4px)',
                  boxShadow: disabled ? undefined : 4,
                },
              }}
            >
              <CardContent
                sx={{
                  textAlign: 'center',
                  p: 3,
                  '&:last-child': { pb: 3 },
                }}
              >
                <Typography variant="h3" component="div">
                  {value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )
      })}
    </Grid>
  )
}
