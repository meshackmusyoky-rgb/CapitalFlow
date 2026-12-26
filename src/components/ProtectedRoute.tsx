import { Navigate, Outlet } from 'react-router-dom'
import { useDemoSession } from '../context/useDemoSession'

export function ProtectedRoute() {
  const { isAuthenticated } = useDemoSession()

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />
  }

  return <Outlet />
}
