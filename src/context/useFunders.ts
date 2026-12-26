import { useContext } from 'react'
import { FunderContext } from './FunderContext'

export function useFunders() {
  const context = useContext(FunderContext)
  if (!context) {
    throw new Error('useFunders must be used within FunderProvider')
  }
  return context
}
