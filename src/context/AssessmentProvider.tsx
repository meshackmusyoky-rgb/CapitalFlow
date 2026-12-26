import {
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import type { Assessment, Client } from '../types/models'
import {
  AssessmentContext,
  type AssessmentContextValue,
  type AssessmentDraft,
} from './AssessmentContext'
import { useDemoSession } from './useDemoSession'
import { calculateFundabilityScore } from '../utils/fundability'
import { getFundabilityBand } from '../data/fundabilityModel'
import { recentClients } from '../data/demo'
import {
  isClientReference,
  migrateClientReferences,
} from '../utils/clientReference'

const STORAGE_KEY = 'capitalflow.assessments.v1'

type AssessmentStore = Record<string, Assessment[]>

/** Maps every client id to its current reference (older references are converted first). */
function clientReferenceMap() {
  const map = new Map<string, string>()
  try {
    const stored = window.localStorage.getItem('capitalflow.clients.v1')
    const source: Record<string, Array<Pick<Client, 'id' | 'clientNumber' | 'createdAt'>>> =
      stored ? JSON.parse(stored) : { northstar: recentClients }
    Object.values(source).forEach((list) =>
      migrateClientReferences(list).forEach((client) =>
        map.set(client.id, client.clientNumber),
      ),
    )
  } catch {
    // Fall back to the seeded references when browser storage is unavailable.
  }
  return map
}

function readStore(): AssessmentStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const references = clientReferenceMap()
      const parsed = JSON.parse(stored) as AssessmentStore
      const migrated = Object.fromEntries(
        Object.entries(parsed).map(([organizationId, list]) => [
          organizationId,
          list.map((assessment) =>
            isClientReference(assessment.assessmentNumber)
              ? assessment
              : {
                  ...assessment,
                  assessmentNumber:
                    references.get(assessment.clientId) ?? assessment.assessmentNumber,
                },
          ),
        ]),
      )
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      return migrated
    }
  } catch {
    // The demo remains usable if browser storage is unavailable.
  }
  return { northstar: [] }
}

function getClientReference(clientId: string) {
  return (
    clientReferenceMap().get(clientId) ??
    recentClients.find((client) => client.id === clientId)?.clientNumber ??
    clientId
  )
}

export function AssessmentProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<AssessmentStore>(readStore)
  const assessments = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<AssessmentContextValue>(() => {
    const saveStore = (nextStore: AssessmentStore) => {
      setStore(nextStore)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch {
        // Local demo state continues to work in memory if storage fails.
      }
    }

    return {
      assessments,
      createAssessment: (draft: AssessmentDraft) => {
        const now = new Date().toISOString()
        const current = store[activeOrganization.id] ?? []
        const assessment: Assessment = {
          ...draft,
          id: `assessment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          assessmentNumber: getClientReference(draft.clientId),
          score: calculateFundabilityScore(draft.categories),
          fundabilityBand: getFundabilityBand(
            calculateFundabilityScore(draft.categories),
          ).label,
          narrativeSummary: draft.narrativeSummary,
          methodologyVersion: 'CF-FUNDABILITY-V1',
          createdAt: now,
          updatedAt: 'Today',
        }
        saveStore({
          ...store,
          [activeOrganization.id]: [assessment, ...current],
        })
        return assessment
      },
      updateAssessment: (assessmentId: string, draft: AssessmentDraft) => {
        const current = store[activeOrganization.id] ?? []
        saveStore({
          ...store,
          [activeOrganization.id]: current.map((assessment) =>
            assessment.id === assessmentId
              ? {
                  ...assessment,
                  ...draft,
                  score: calculateFundabilityScore(draft.categories),
                  fundabilityBand: getFundabilityBand(
                    calculateFundabilityScore(draft.categories),
                  ).label,
                  narrativeSummary: draft.narrativeSummary,
                  updatedAt: 'Today',
                }
              : assessment,
          ),
        })
      },
      deleteAssessment: (assessmentId: string) => {
        const current = store[activeOrganization.id] ?? []
        saveStore({
          ...store,
          [activeOrganization.id]: current.filter(
            (assessment) => assessment.id !== assessmentId,
          ),
        })
      },
    }
  }, [activeOrganization, assessments, store])

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  )
}
