import { useMemo, useState, type PropsWithChildren } from 'react'
import { demoOpportunities } from '../data/opportunities'
import type {
  FundingOpportunity,
  FundingOpportunityDraft,
} from '../types/models'
import {
  OpportunityContext,
  type OpportunityContextValue,
} from './OpportunityContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.opportunities.v1'

type OpportunityStore = Record<string, FundingOpportunity[]>

function readStore(): OpportunityStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as OpportunityStore
    }
  } catch {
    // Keep demo data available in memory when browser storage is unavailable.
  }
  return { northstar: demoOpportunities }
}

export function OpportunityProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<OpportunityStore>(readStore)
  const opportunities = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<OpportunityContextValue>(() => {
    const save = (nextStore: OpportunityStore) => {
      setStore(nextStore)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch {
        // Keep working with in-memory demo state.
      }
    }

    return {
      opportunities,
      createOpportunity: (draft: FundingOpportunityDraft) => {
        const now = new Date().toISOString()
        const opportunity: FundingOpportunity = {
          ...draft,
          id: `opportunity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          createdAt: now,
          updatedAt: now,
        }
        save({
          ...store,
          [activeOrganization.id]: [
            opportunity,
            ...(store[activeOrganization.id] ?? []),
          ],
        })
        return opportunity
      },
      updateOpportunity: (
        opportunityId: string,
        draft: FundingOpportunityDraft,
      ) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).map(
            (opportunity) =>
              opportunity.id === opportunityId
                ? { ...opportunity, ...draft, updatedAt: new Date().toISOString() }
                : opportunity,
          ),
        })
      },
      deleteOpportunity: (opportunityId: string) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).filter(
            (opportunity) => opportunity.id !== opportunityId,
          ),
        })
      },
    }
  }, [activeOrganization.id, opportunities, store])

  return (
    <OpportunityContext.Provider value={value}>
      {children}
    </OpportunityContext.Provider>
  )
}
