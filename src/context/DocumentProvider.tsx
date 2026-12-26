import { useMemo, useState, type PropsWithChildren } from 'react'
import type {
  ManagedDocument,
  ManagedDocumentDraft,
} from '../types/models'
import {
  deleteDocumentFile,
  storeDocumentFile,
} from '../utils/documentFiles'
import {
  DocumentContext,
  type DocumentContextValue,
} from './DocumentContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.documents.v1'

type DocumentStore = Record<string, ManagedDocument[]>

function readStore(): DocumentStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored) as DocumentStore
    }
  } catch {
    // Keep an empty document library available when browser storage is unavailable.
  }
  return {}
}

function createDocumentNumber(
  organizationId: string,
  documents: ManagedDocument[],
) {
  const prefix =
    organizationId === 'northstar'
      ? 'NA'
      : organizationId === 'mavuno'
        ? 'MF'
        : 'AA'
  const highestNumber = documents.reduce((highest, document) => {
    const suffix = document.documentNumber.split('-').at(-1)
    const parsed = suffix ? Number.parseInt(suffix, 10) : 0
    return Number.isNaN(parsed) ? highest : Math.max(highest, parsed)
  }, 0)
  return `CFD-${prefix}-${String(highestNumber + 1).padStart(4, '0')}`
}

export function DocumentProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<DocumentStore>(readStore)
  const documents = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )

  const value = useMemo<DocumentContextValue>(() => {
    const save = (nextStore: DocumentStore) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      } catch (error) {
        const detail =
          error instanceof Error ? error.message : 'Unknown browser storage error'
        throw new Error(`Could not save document details in this browser: ${detail}`)
      }
      setStore(nextStore)
    }

    return {
      documents,
      createDocument: async (draft: ManagedDocumentDraft, file: File) => {
        const id = `document-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        await storeDocumentFile(id, activeOrganization.id, file)
        const now = new Date().toISOString()
        const document: ManagedDocument = {
          ...draft,
          id,
          organizationId: activeOrganization.id,
          documentNumber: createDocumentNumber(
            activeOrganization.id,
            store[activeOrganization.id] ?? [],
          ),
          fileName: file.name,
          fileType: file.type || 'application/octet-stream',
          fileSize: file.size,
          createdAt: now,
          updatedAt: now,
        }
        try {
          save({
            ...store,
            [activeOrganization.id]: [
              document,
              ...(store[activeOrganization.id] ?? []),
            ],
          })
        } catch (error) {
          try {
            await deleteDocumentFile(id, activeOrganization.id)
          } catch (cleanupError) {
            throw new AggregateError(
              [error, cleanupError],
              'Could not save document details or clean up its uploaded file.',
            )
          }
          throw error
        }
        return document
      },
      updateDocument: (
        documentId: string,
        draft: ManagedDocumentDraft,
      ) => {
        const current = store[activeOrganization.id] ?? []
        if (!current.some((document) => document.id === documentId)) {
          throw new Error('Could not update the document because it no longer exists.')
        }
        save({
          ...store,
          [activeOrganization.id]: current.map((document) =>
            document.id === documentId
              ? { ...document, ...draft, updatedAt: new Date().toISOString() }
              : document,
          ),
        })
      },
      deleteDocument: async (documentId: string) => {
        const current = store[activeOrganization.id] ?? []
        const existing = current.find((document) => document.id === documentId)
        if (!existing) {
          throw new Error('Could not delete the document because it no longer exists.')
        }
        save({
          ...store,
          [activeOrganization.id]: current.filter(
            (document) => document.id !== documentId,
          ),
        })
        await deleteDocumentFile(documentId, activeOrganization.id)
      },
    }
  }, [activeOrganization.id, documents, store])

  return (
    <DocumentContext.Provider value={value}>
      {children}
    </DocumentContext.Provider>
  )
}
