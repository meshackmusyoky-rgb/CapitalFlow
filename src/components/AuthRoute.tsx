import { Navigate } from 'react-router-dom'
import { useDemoSession } from '../context/useDemoSession'
import { AuthScreen } from './AuthScreen'

export function AuthRoute() {
  const { isAuthenticated } = useDemoSession()

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />
  }

  return <AuthScreen />
}
