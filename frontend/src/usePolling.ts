// Loads data again every 4 seconds, so changes appear without a refresh.
import { useCallback, useEffect, useRef, useState } from 'react'
import { messageOf } from './api'

const EVERY_MS = 4000

export function usePolling<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const latestRequest = useRef(0)

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current
    try {
      const result = await load()
      if (request !== latestRequest.current) return
      setData(result)
      setError('')
    } catch (e) {
      if (request === latestRequest.current) setError(messageOf(e))
    }
  }, [load])

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, EVERY_MS)
    return () => clearInterval(timer)
  }, [refresh])

  return { data, error, refresh }
}
