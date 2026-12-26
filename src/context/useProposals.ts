import { useContext } from 'react'
import { ProposalContext } from './ProposalContext'

export function useProposals() {
  const context = useContext(ProposalContext)
  if (!context) {
    throw new Error('useProposals must be used within ProposalProvider')
  }
  return context
}
