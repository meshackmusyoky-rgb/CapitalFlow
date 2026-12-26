import type { ProposalAttachment } from '../types/models'

const DATABASE_NAME = 'capitalflow-proposal-files'
const STORE_NAME = 'attachments'
const DATABASE_VERSION = 1

type StoredProposalAttachment = ProposalAttachment & {
  organizationId: string
  data: ArrayBuffer
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error('This browser does not support local proposal file storage.'))
      return
    }

    const request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => {
      reject(
        new Error(
          request.error?.message ?? 'Could not open local proposal file storage.',
        ),
      )
    }
    request.onblocked = () => {
      reject(new Error('Local proposal file storage is busy in another tab.'))
    }
  })
}

function transactionError(
  transaction: IDBTransaction,
  operation: 'save' | 'read' | 'delete',
) {
  const fallbackMessage = {
    save: 'Could not save the proposal file locally.',
    read: 'Could not read the proposal file from local storage.',
    delete: 'Could not delete the proposal file from local storage.',
  }[operation]
  return new Error(
    transaction.error?.message ?? fallbackMessage,
  )
}

export async function storeProposalAttachment(
  organizationId: string,
  file: File,
): Promise<ProposalAttachment> {
  const attachment: ProposalAttachment = {
    id: `proposal-file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    fileName: file.name,
    fileType: 'application/pdf',
    fileSize: file.size,
  }
  const record: StoredProposalAttachment = {
    ...attachment,
    organizationId,
    data: await file.arrayBuffer(),
  }
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(record)
    transaction.oncomplete = () => {
      database.close()
      resolve(attachment)
    }
    transaction.onerror = () => {
      database.close()
      reject(transactionError(transaction, 'save'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transactionError(transaction, 'save'))
    }
  })
}

export async function readProposalAttachment(
  attachmentId: string,
  organizationId: string,
): Promise<StoredProposalAttachment | undefined> {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(attachmentId)
    let attachment: StoredProposalAttachment | undefined

    request.onsuccess = () => {
      const result = request.result as StoredProposalAttachment | undefined
      if (result?.organizationId === organizationId) {
        attachment = result
      }
    }
    transaction.oncomplete = () => {
      database.close()
      resolve(attachment)
    }
    transaction.onerror = () => {
      database.close()
      reject(transactionError(transaction, 'read'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transactionError(transaction, 'read'))
    }
  })
}

export async function deleteProposalAttachment(
  attachmentId: string,
  organizationId: string,
): Promise<void> {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(attachmentId)
    request.onsuccess = () => {
      const result = request.result as StoredProposalAttachment | undefined
      if (result?.organizationId === organizationId) {
        store.delete(attachmentId)
      }
    }
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transactionError(transaction, 'delete'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transactionError(transaction, 'delete'))
    }
  })
}
