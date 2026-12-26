import { createContext } from 'react'
import type {
  ManagedDocument,
  ManagedDocumentDraft,
} from '../types/models'

export type DocumentContextValue = {
  documents: ManagedDocument[]
  createDocument: (
    draft: ManagedDocumentDraft,
    file: File,
  ) => Promise<ManagedDocument>
  updateDocument: (
    documentId: string,
    draft: ManagedDocumentDraft,
  ) => void
  deleteDocument: (documentId: string) => Promise<void>
}

export const DocumentContext = createContext<
  DocumentContextValue | undefined
>(undefined)
