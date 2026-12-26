import { useContext } from 'react'
import { NewBusinessContext } from './NewBusinessContext'

export function useNewBusiness() {
  const context = useContext(NewBusinessContext)
  if (!context) {
    throw new Error('useNewBusiness must be used within NewBusinessProvider')
  }
  return context
}
