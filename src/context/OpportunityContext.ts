import { createContext } from 'react'
import type {
  FundingOpportunity,
  FundingOpportunityDraft,
} from '../types/models'

export type OpportunityContextValue = {
  opportunities: FundingOpportunity[]
  createOpportunity: (draft: FundingOpportunityDraft) => FundingOpportunity
  updateOpportunity: (
    opportunityId: string,
    draft: FundingOpportunityDraft,
  ) => void
  deleteOpportunity: (opportunityId: string) => void
}

export const OpportunityContext = createContext<
  OpportunityContextValue | undefined
>(undefined)
