import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getLoggedInUser, loginUser } from '../api/auth'
import { setAuthToken, setSessionExpiredHandler } from '../api/client'
import { getLoggedInInspector, loginInspector } from '../api/inspector'
import { clearSession, loadSession, saveSession } from '../utils/storage'

const AuthContext = createContext(null)

async function fetchAccount(role) {
  if (role === 'inspector') {
    const { inspector } = await getLoggedInInspector()
    return { user: inspector, role: 'inspector' }
  }
  const { user } = await getLoggedInUser()
  return { user, role: user.role || 'user' }
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState({ user: null, role: null })
  const [starting, setStarting] = useState(true)
  const [startError, setStartError] = useState('')
  const [notice, setNotice] = useState('')

  const logout = useCallback(async (message = '') => {
    setAuthToken(null)
    setAccount({ user: null, role: null })
    setNotice(message)
    await clearSession()
  }, [])

  // open the app already logged in when a saved login still works
  const restore = useCallback(async () => {
    setStarting(true)
    setStartError('')
    try {
      const session = await loadSession()
      if (session.token) {
        setAuthToken(session.token)
        setAccount(await fetchAccount(session.role))
      }
    } catch (err) {
      // no internet is not a reason to log someone out
      if (err.isNetworkError) setStartError(err.message)
      else await logout('Please log in again.')
    } finally {
      setStarting(false)
    }
  }, [logout])

  useEffect(() => {
    setSessionExpiredHandler(() => logout('Your login has expired. Please log in again.'))
    restore()
  }, [logout, restore])

  const login = useCallback(async (email, password) => {
    let session
    try {
      session = await loginUser({ email, password })
    } catch (err) {
      if (err.message !== 'No user found with the email.') throw err
      // not a household or admin account, so try the inspectors
      try {
        session = await loginInspector({ email, password })
      } catch (inspectorErr) {
        if (inspectorErr.message !== 'No inspector found with this email.') throw inspectorErr
        throw new Error('No account found with this email.')
      }
    }

    setAuthToken(session.token)
    const nextAccount = await fetchAccount(session.role)
    await saveSession(session.token, nextAccount.role)
    setNotice('')
    setAccount(nextAccount)
  }, [])

  // get the latest coins, stats and approval status
  const refreshUser = useCallback(async () => {
    const next = await fetchAccount(account.role)
    setAccount((prev) => (prev.role ? next : prev))
    return next.user
  }, [account.role])

  const setUser = useCallback((user) => setAccount((prev) => ({ ...prev, user })), [])

  const value = useMemo(
    () => ({ ...account, starting, startError, notice, setNotice, restore, login, logout, refreshUser, setUser }),
    [account, starting, startError, notice, restore, login, logout, refreshUser, setUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
