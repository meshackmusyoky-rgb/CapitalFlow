import { useMemo, useState, type PropsWithChildren } from 'react'
import { demoProposals } from '../data/proposals'
import type {
  ConsultancyProposal,
  Proposal,
  ProposalDraft,
} from '../types/models'
import {
  deleteProposalAttachment,
  storeProposalAttachment,
} from '../utils/proposalFiles'
import {
  ProposalContext,
  type ProposalContextValue,
} from './ProposalContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.proposals.v1'

type ProposalStore = Record<string, Proposal[]>
type LegacyProposal = Omit<ConsultancyProposal, 'proposalType'>

function readStore(): ProposalStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const saved = JSON.parse(stored) as Record<
        string,
        Array<Proposal | LegacyProposal>
      >
      return Object.fromEntries(
        Object.entries(saved).map(([organizationId, proposals]) => [
          organizationId,
          proposals.map((proposal) =>
            'proposalType' in proposal
              ? proposal
              : { ...proposal, proposalType: 'consultancy' as const },
          ),
        ]),
      )
    }
  } catch {
    // Keep demo data available in memory when browser storage is unavailable.
  }
  return { northstar: demoProposals }
}

function createProposalNumber(organizationId: string, proposals: Proposal[]) {
  const prefix =
    organizationId === 'northstar'
      ? 'NA'
      : organizationId === 'mavuno'
        ? 'MF'
        : 'AA'
  const highestNumber = proposals.reduce((highest, proposal) => {
    const suffix = proposal.proposalNumber.split('-').at(-1)
    const parsed = suffix ? Number.parseInt(suffix, 10) : 0
    return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
  }, 0)
  return `CFP-${prefix}-${String(highestNumber + 1).padStart(4, '0')}`
}

export function ProposalProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<ProposalStore>(readStore)
  const proposals = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<ProposalContextValue>(() => {
    const save = (nextStore: ProposalStore) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : 'Unknown browser storage error'
        throw new Error(`Could not save proposal details in this browser: ${detail}`)
      }
      setStore(nextStore)
    }

    return {
      proposals,
      createProposal: async (draft: ProposalDraft, file?: File) => {
        const attachment = file
          ? await storeProposalAttachment(activeOrganization.id, file)
          : undefined
        const now = new Date().toISOString()
        const proposal: Proposal = {
          ...draft,
          id: `proposal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          proposalNumber: createProposalNumber(
            activeOrganization.id,
            store[activeOrganization.id] ?? [],
          ),
          ...(attachment ? { attachment } : {}),
          createdAt: now,
          updatedAt: now,
        }
        try {
          save({
            ...store,
            [activeOrganization.id]: [
              proposal,
              ...(store[activeOrganization.id] ?? []),
            ],
          })
        } catch (error) {
          if (attachment) {
            try {
              await deleteProposalAttachment(
                attachment.id,
                activeOrganization.id,
              )
            } catch (cleanupError) {
              throw new AggregateError(
                [error, cleanupError],
                'Could not save proposal details or clean up its uploaded PDF.',
              )
            }
          }
          throw error
        }
        return proposal
      },
      updateProposal: (proposalId: string, draft: ProposalDraft) => {
        const current = store[activeOrganization.id] ?? []
        const existing = current.find((proposal) => proposal.id === proposalId)
        if (!existing) {
          throw new Error('Could not update the proposal because it no longer exists.')
        }
        if (existing.proposalType !== draft.proposalType) {
          throw new Error('A proposal cannot be changed to a different proposal type.')
        }
        save({
          ...store,
          [activeOrganization.id]: current.map((proposal) => {
            if (proposal.id !== proposalId) return proposal
            return {
              ...proposal,
              ...draft,
              updatedAt: new Date().toISOString(),
            }
          }),
        })
      },
      deleteProposal: async (proposalId: string) => {
        const current = store[activeOrganization.id] ?? []
        const existing = current.find((proposal) => proposal.id === proposalId)
        if (!existing) {
          throw new Error('Could not delete the proposal because it no longer exists.')
        }
        save({
          ...store,
          [activeOrganization.id]: current.filter(
            (proposal) => proposal.id !== proposalId,
          ),
        })
        if (existing.attachment) {
          await deleteProposalAttachment(
            existing.attachment.id,
            activeOrganization.id,
          )
        }
      },
    }
  }, [activeOrganization.id, proposals, store])

  return (
    <ProposalContext.Provider value={value}>
      {children}
    </ProposalContext.Provider>
  )
}
