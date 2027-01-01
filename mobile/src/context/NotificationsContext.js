import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AppState } from 'react-native'
import { getNotifications, markNotificationsRead } from '../api/notifications'
import { useAuth } from './AuthContext'

const REFRESH_MS = 30 * 1000
const NotificationsContext = createContext(null)

// Only inspectors get notifications. They refresh every 30 seconds while the app is open.
export function NotificationsProvider({ children }) {
  const { role } = useAuth()
  const isInspector = role === 'inspector'
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const data = await getNotifications()
      setItems(data.items || [])
      setUnreadCount(data.unreadCount || 0)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const markRead = useCallback(
    async (ids = []) => {
      await markNotificationsRead(ids)
      await refresh()
    },
    [refresh]
  )

  useEffect(() => {
    if (!isInspector) {
      setItems([])
      setUnreadCount(0)
      return
    }
    refresh()
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh()
    }, REFRESH_MS)
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh()
    })
    return () => {
      clearInterval(timer)
      subscription.remove()
    }
  }, [isInspector, refresh])

  const value = useMemo(
    () => ({ items, unreadCount, error, refresh, markRead }),
    [items, unreadCount, error, refresh, markRead]
  )
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export const useNotifications = () => useContext(NotificationsContext)
