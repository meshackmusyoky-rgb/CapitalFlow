import { useMemo, useState, type PropsWithChildren } from 'react'
import { demoFundingPipeline } from '../data/fundingPipeline'
import type {
  FundingPipelineRecord,
  FundingPipelineRecordDraft,
  FundingPipelineStage,
} from '../types/models'
import {
  FundingPipelineContext,
  type FundingPipelineContextValue,
} from './FundingPipelineContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.fundingPipeline.v1'
const LEGACY_STORAGE_KEY = 'capitalflow.applications.v1'

type FundingPipelineStore = Record<string, FundingPipelineRecord[]>
type LegacyApplicationStage =
  | 'Opportunity identified'
  | 'Eligibility reviewed'
  | 'Preparation'
  | 'Submitted'
  | 'Under review'
  | 'Approved'
  | 'Declined'
  | 'Withdrawn'
type LegacyFundingApplication = {
  id: string
  organizationId: string
  clientId: string
  stage: LegacyApplicationStage
  amountRequested: number
  nextFollowUpDate: string
  outstandingItems: string
  notes: string
  outcome: string
  createdAt: string
  updatedAt: string
}

function migrateLegacyApplications(): FundingPipelineStore | undefined {
  try {
    const stored = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!stored) return undefined

    const legacyStore = JSON.parse(stored) as Record<
      string,
      LegacyFundingApplication[]
    >
    return Object.fromEntries(
      Object.entries(legacyStore).map(([organizationId, applications]) => {
        const byClient = new Map<string, FundingPipelineRecord>()
        applications.forEach((application) => {
          const current = byClient.get(application.clientId)
          if (current && current.updatedAt >= application.updatedAt) return

          const stageMap: Record<
            LegacyApplicationStage,
            FundingPipelineStage
          > = {
            'Opportunity identified': 'Scouting',
            'Eligibility reviewed': 'Diagnostic',
            Preparation: 'Proposal Prep',
            Submitted: 'Funder Engagement',
            'Under review': 'Funder Engagement',
            Approved: 'Funder Engagement',
            Declined: 'Lost',
            Withdrawn: 'On Hold',
          }
          const notes = [
            application.notes,
            application.outstandingItems
              ? `Previously outstanding: ${application.outstandingItems}`
              : '',
            application.outcome ? `Previous outcome: ${application.outcome}` : '',
          ]
            .filter(Boolean)
            .join('\n')
          byClient.set(application.clientId, {
            id: application.id,
            organizationId,
            clientId: application.clientId,
            clientTier: '',
            stage: stageMap[application.stage],
            dateOnboarded: '',
            fundingNeed: application.amountRequested,
            fundabilityScore: null,
            nextAction: '',
            nextActionDate: application.nextFollowUpDate,
            notes,
            createdAt: application.createdAt,
            updatedAt: application.updatedAt,
          })
        })
        return [organizationId, [...byClient.values()]]
      }),
    )
  } catch {
    return undefined
  }
}

function readStore(): FundingPipelineStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as FundingPipelineStore
    }
  } catch {
    // Keep demo data available in memory when browser storage is unavailable.
  }
  return migrateLegacyApplications() ?? { northstar: demoFundingPipeline }
}

export function FundingPipelineProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<FundingPipelineStore>(readStore)
  const records = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<FundingPipelineContextValue>(() => {
    const save = (nextStore: FundingPipelineStore) => {
      setStore(nextStore)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch {
        // Keep working with in-memory demo state.
      }
    }

    return {
      records,
      createRecord: (draft: FundingPipelineRecordDraft) => {
        const now = new Date().toISOString()
        const record: FundingPipelineRecord = {
          ...draft,
          id: `pipeline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId: activeOrganization.id,
          createdAt: now,
          updatedAt: now,
        }
        save({
          ...store,
          [activeOrganization.id]: [
            record,
            ...(store[activeOrganization.id] ?? []),
          ],
        })
        return record
      },
      updateRecord: (recordId: string, draft: FundingPipelineRecordDraft) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).map(
            (record) =>
              record.id === recordId
                ? { ...record, ...draft, updatedAt: new Date().toISOString() }
                : record,
          ),
        })
      },
      deleteRecord: (recordId: string) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).filter(
            (record) => record.id !== recordId,
          ),
        })
      },
    }
  }, [activeOrganization.id, records, store])

  return (
    <FundingPipelineContext.Provider value={value}>
      {children}
    </FundingPipelineContext.Provider>
  )
}
