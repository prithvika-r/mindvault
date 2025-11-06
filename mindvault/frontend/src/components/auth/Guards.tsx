import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

export function RequireAuth() {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return <Outlet />
}

export function RequireRole({ role }: { role: 'student' | 'mentor' }) {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (!user || user.role !== role) return <Navigate to="/" replace />
  return <Outlet />
}
