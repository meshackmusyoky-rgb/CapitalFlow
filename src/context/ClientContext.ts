import { createContext } from 'react'
import type { Client, ClientDraft } from '../types/models'

export type ClientContextValue = {
  clients: Client[]
  createClient: (draft: ClientDraft) => Client
  updateClient: (clientId: string, draft: ClientDraft) => void
  deleteClient: (clientId: string) => void
}

export const ClientContext = createContext<ClientContextValue | undefined>(
  undefined,
)
