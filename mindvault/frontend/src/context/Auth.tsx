import { createContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

export type User = { email: string; role: 'student' | 'mentor' }

export type AuthContextType = {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, role: 'student' | 'mentor') => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const t = localStorage.getItem('token')
    const u = localStorage.getItem('user')
    if (t && u) {
      setToken(t)
      try { setUser(JSON.parse(u)) } catch {
        // Ignore invalid JSON in localStorage
      }
    }
  }, [])

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password })
    const t = res.data.token as string
    const u = res.data.user as User
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
    setToken(t)
    setUser(u)
  }

  const signup = async (email: string, password: string, role: string) => {
    const res = await api.post('/auth/signup', { email, password, role })
    const t = res.data.token as string
    const u = res.data.user as User
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
    setToken(t)
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({ user, token, login, signup, logout }), [user, token])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
