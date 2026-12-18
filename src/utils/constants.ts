// Valores das cartas de Planning Poker (sequência de Fibonacci)
export const FIBONACCI_VALUES = [
  '0',
  '1',
  '2',
  '3',
  '5',
  '8',
  '13',
  '21',
  '34',
  '55',
  '89',
  '?',
  '☕',
] as const

export type FibonacciValue = typeof FIBONACCI_VALUES[number]
