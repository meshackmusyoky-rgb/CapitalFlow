import {
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { recentClients } from '../data/demo'
import type { Client, ClientDraft } from '../types/models'
import { ClientContext, type ClientContextValue } from './ClientContext'
import {
  migrateClientReferences,
  nextClientReference,
} from '../utils/clientReference'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.clients.v1'

type ClientStore = Record<string, Client[]>

function migrateStoredClients(store: ClientStore): ClientStore {
  return Object.fromEntries(
    Object.entries(store).map(([organizationId, list]) => [
      organizationId,
      migrateClientReferences(list),
    ]),
  )
}

function readStore(): ClientStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const migrated = migrateStoredClients(JSON.parse(stored) as ClientStore)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      return migrated
    }
  } catch {
    // The demo remains usable if browser storage is unavailable.
  }

  return {
    northstar: recentClients,
  }
}

function createInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function ClientProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<ClientStore>(readStore)

  const clients = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<ClientContextValue>(() => {
    const saveStore = (nextStore: ClientStore) => {
      setStore(nextStore)
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch {
        // Local demo state continues to work in memory if storage fails.
      }
    }

    return {
      clients,
      createClient: (draft: ClientDraft) => {
        const now = new Date().toISOString()
        const client: Client = {
          ...draft,
          id: `client-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId: activeOrganization.id,
          clientNumber: nextClientReference(
            store[activeOrganization.id] ?? [],
            new Date(),
          ),
          initials: createInitials(draft.name),
          createdAt: now,
          updatedAt: 'Today',
        }
        saveStore({
          ...store,
          [activeOrganization.id]: [
            ...(store[activeOrganization.id] ?? []),
            client,
          ],
        })
        return client
      },
      updateClient: (clientId: string, draft: ClientDraft) => {
        const current = store[activeOrganization.id] ?? []
        saveStore({
          ...store,
          [activeOrganization.id]: current.map((client) =>
            client.id === clientId
              ? {
                  ...client,
                  ...draft,
                  initials: createInitials(draft.name),
                  updatedAt: 'Today',
                }
              : client,
          ),
        })
      },
      deleteClient: (clientId: string) => {
        const current = store[activeOrganization.id] ?? []
        saveStore({
          ...store,
          [activeOrganization.id]: current.filter(
            (client) => client.id !== clientId,
          ),
        })
      },
    }
  }, [activeOrganization.id, clients, store])

  return (
    <ClientContext.Provider value={value}>{children}</ClientContext.Provider>
  )
}
