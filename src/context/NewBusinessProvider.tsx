import { useMemo, useState, type PropsWithChildren } from 'react'
import { demoNewBusinessOpportunities } from '../data/newBusiness'
import type {
  NewBusinessOpportunity,
  NewBusinessOpportunityDraft,
} from '../types/models'
import {
  NewBusinessContext,
  type NewBusinessContextValue,
} from './NewBusinessContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.new-business.v1'

type NewBusinessStore = Record<string, NewBusinessOpportunity[]>

function readStore(): NewBusinessStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as NewBusinessStore
    }
  } catch {
    // Keep demo data available in memory when browser storage is unavailable.
  }
  return { northstar: demoNewBusinessOpportunities }
}

export function NewBusinessProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<NewBusinessStore>(readStore)
  const opportunities = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<NewBusinessContextValue>(() => {
    const save = (nextStore: NewBusinessStore) => {
      setStore(nextStore)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch {
        // Keep working with in-memory demo state.
      }
    }

    return {
      opportunities,
      createOpportunity: (draft: NewBusinessOpportunityDraft) => {
        const now = new Date().toISOString()
        const opportunity: NewBusinessOpportunity = {
          ...draft,
          id: `new-business-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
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
        draft: NewBusinessOpportunityDraft,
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
    <NewBusinessContext.Provider value={value}>
      {children}
    </NewBusinessContext.Provider>
  )
}
