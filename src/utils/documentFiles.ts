const DATABASE_NAME = 'capitalflow-documents'
const STORE_NAME = 'files'
const DATABASE_VERSION = 1

export type StoredDocumentFile = {
  documentId: string
  organizationId: string
  fileName: string
  fileType: string
  data: ArrayBuffer
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(new Error('This browser does not support local document storage.'))
      return
    }

    const request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'documentId' })
      }
    }
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => {
      reject(
        new Error(
          request.error?.message ?? 'Could not open local document storage.',
        ),
      )
    }
    request.onblocked = () => {
      reject(new Error('Local document storage is busy in another tab.'))
    }
  })
}

function transactionError(
  transaction: IDBTransaction,
  operation: 'save' | 'read' | 'delete',
) {
  const fallbackMessage = {
    save: 'Could not save the document file locally.',
    read: 'Could not read the document file from local storage.',
    delete: 'Could not delete the document file from local storage.',
  }[operation]
  return new Error(transaction.error?.message ?? fallbackMessage)
}

export async function storeDocumentFile(
  documentId: string,
  organizationId: string,
  file: File,
): Promise<void> {
  const storedFile: StoredDocumentFile = {
    documentId,
    organizationId,
    fileName: file.name,
    fileType: file.type || 'application/octet-stream',
    data: await file.arrayBuffer(),
  }
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(storedFile)
    transaction.oncomplete = () => {
      database.close()
      resolve()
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

export async function readDocumentFile(
  documentId: string,
  organizationId: string,
): Promise<StoredDocumentFile | undefined> {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(documentId)
    let storedFile: StoredDocumentFile | undefined

    request.onsuccess = () => {
      const result = request.result as StoredDocumentFile | undefined
      if (result?.organizationId === organizationId) {
        storedFile = result
      }
    }
    transaction.oncomplete = () => {
      database.close()
      resolve(storedFile)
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

export async function deleteDocumentFile(
  documentId: string,
  organizationId: string,
): Promise<void> {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(documentId)
    request.onsuccess = () => {
      const result = request.result as StoredDocumentFile | undefined
      if (result?.organizationId === organizationId) {
        store.delete(documentId)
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
