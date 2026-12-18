import { useEffect, useRef, useCallback } from 'react'

interface UseRoomPollingOptions {
  roomId: string
  enabled: boolean
  onUpdate: () => void
  interval?: number
}

export function useRoomPolling({
  roomId,
  enabled,
  onUpdate,
  interval = 3000, // 3 segundos por padrão
}: UseRoomPollingOptions) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastUpdateRef = useRef<string>('')

  const checkForUpdates = useCallback(async () => {
    if (!enabled || !roomId) return

    try {
      const response = await fetch(`/api/rooms/${roomId}`)
      if (!response.ok) return

      const data = await response.json()
      const currentUpdate = JSON.stringify(data.room)

      // Verificar se houve mudanças
      if (lastUpdateRef.current && currentUpdate !== lastUpdateRef.current) {
        console.log('Detectada atualização na sala via polling')
        onUpdate()
      }

      lastUpdateRef.current = currentUpdate
    } catch (error) {
      console.error('Erro no polling:', error)
    }
  }, [roomId, enabled, onUpdate])

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    // Fazer primeira verificação imediatamente
    checkForUpdates()

    // Configurar polling
    intervalRef.current = setInterval(checkForUpdates, interval)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [enabled, checkForUpdates, interval])

  return { isPolling: enabled }
}
