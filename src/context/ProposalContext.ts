import { createContext } from 'react'
import type { Proposal, ProposalDraft } from '../types/models'

export type ProposalContextValue = {
  proposals: Proposal[]
  createProposal: (draft: ProposalDraft, file?: File) => Promise<Proposal>
  updateProposal: (proposalId: string, draft: ProposalDraft) => void
  deleteProposal: (proposalId: string) => Promise<void>
}

export const ProposalContext = createContext<ProposalContextValue | undefined>(
  undefined,
)
