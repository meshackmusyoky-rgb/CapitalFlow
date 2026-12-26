import { useContext } from 'react'
import { EngagementContext } from './EngagementContext'

export function useEngagements() {
  const context = useContext(EngagementContext)
  if (!context) {
    throw new Error(
      'useEngagements must be used within EngagementProvider',
    )
  }
  return context
}
