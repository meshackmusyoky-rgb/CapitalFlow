import { createContext } from 'react'
import type {
  NewBusinessOpportunity,
  NewBusinessOpportunityDraft,
} from '../types/models'

export type NewBusinessContextValue = {
  opportunities: NewBusinessOpportunity[]
  createOpportunity: (draft: NewBusinessOpportunityDraft) => NewBusinessOpportunity
  updateOpportunity: (
    opportunityId: string,
    draft: NewBusinessOpportunityDraft,
  ) => void
  deleteOpportunity: (opportunityId: string) => void
}

export const NewBusinessContext = createContext<
  NewBusinessContextValue | undefined
>(undefined)
