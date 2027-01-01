import { useIsFocused } from 'expo-router'
import { useCallback, useEffect, useRef, useState } from 'react'

// Loads data every time the screen comes into view, and again on pull to refresh.
// Pass a function wrapped in useCallback.
export function useLoad(load) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const latestRequest = useRef(0)
  const isFocused = useIsFocused()

  const reload = useCallback(async () => {
    const request = ++latestRequest.current
    try {
      const result = await load()
      if (request !== latestRequest.current) return // a newer request has replaced this one
      setData(result)
      setError('')
    } catch (err) {
      if (request === latestRequest.current) setError(err.message)
    } finally {
      if (request === latestRequest.current) setLoading(false)
    }
  }, [load])

  // useFocusEffect is not used here: it misses the first screen opened by a login
  useEffect(() => {
    if (isFocused) reload()
  }, [isFocused, reload])

  const refresh = async () => {
    setRefreshing(true)
    await reload()
    setRefreshing(false)
  }

  return { data, setData, error, setError, loading, refreshing, refresh, reload }
}
