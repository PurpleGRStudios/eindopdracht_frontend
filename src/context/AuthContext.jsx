import { createContext, useContext, useState } from 'react'
import {
  clearSession,
  createItem,
  decodeToken,
  getStoredUser,
  isTokenValid,
  loginUser,
  registerUser,
  setStoredUser,
  setToken,
} from '../services/noviApi'

const AuthContext = createContext(null)

function loadSession() {
  if (!isTokenValid()) {
    clearSession()
    return null
  }
  const stored = getStoredUser()
  return stored && { ...stored, id: stored.id ?? decodeToken()?.userId }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession)

  async function login(credentials) {
    const data = await loginUser(credentials)
    if (!data?.token) throw new Error('Geen token ontvangen van de server.')
    // Het login-antwoord bevat geen id, maar de JWT wel (userId).
    const loggedInUser = { ...data.user, id: decodeToken(data.token)?.userId }
    setToken(data.token)
    setStoredUser(loggedInUser)
    setUser(loggedInUser)
  }

  async function register({ username, email, password }) {
    const created = await registerUser({ email, password })
    await login({ email, password })
    // De naam past niet in het NOVI-gebruikersmodel en staat daarom in een eigen collectie.
    try {
      await createItem('profiles', { userId: created.id, name: username })
    } catch {
      // Account bestaat al; een ontbrekend profiel mag het registreren niet laten mislukken.
    }
  }

  function logout() {
    clearSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: Boolean(user), login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth moet binnen een AuthProvider gebruikt worden.')
  return context
}
