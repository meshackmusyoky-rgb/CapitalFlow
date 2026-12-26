import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClients } from '../../context/useClients'
import { useDemoSession } from '../../context/useDemoSession'
import { useDocuments } from '../../context/useDocuments'
import type {
  ManagedDocument,
  ManagedDocumentCategory,
  ManagedDocumentDraft,
  ManagedDocumentStatus,
} from '../../types/models'
import { readDocumentFile } from '../../utils/documentFiles'
import { documentChecklistSections } from '../../data/documentChecklist'
import { Icon } from '../Icon'
import { DocumentForm } from './DocumentForm'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; document: ManagedDocument }

const categories: ManagedDocumentCategory[] = [
  'Business registration',
  'Financial statements',
  'Bank statements',
  'Tax compliance',
  'Management accounts',
  'Business plan',
  'Identification',
  'Legal & governance',
  'Funding application',
  'Other',
]

const statuses: ManagedDocumentStatus[] = [
  'Received',
  'Verified',
  'Needs update',
  'Expired',
]

type DocumentChecklistEntry = {
  received: boolean
  notes: string
}

type DocumentChecklistStore = Record<
  string,
  Record<string, Record<string, DocumentChecklistEntry>>
>

const CHECKLIST_STORAGE_KEY = 'capitalflow.documentChecklist.v1'

function readChecklistStore(): DocumentChecklistStore {
  try {
    const stored = window.localStorage.getItem(CHECKLIST_STORAGE_KEY)
    return stored ? (JSON.parse(stored) as DocumentChecklistStore) : {}
  } catch {
    return {}
  }
}

function toDraft(document: ManagedDocument): ManagedDocumentDraft {
  const {
    clientId,
    title,
    category,
    status,
    receivedDate,
    expiryDate,
    notes,
  } = document
  return {
    clientId,
    title,
    category,
    status,
    receivedDate,
    expiryDate,
    notes,
  }
}

function displayStatus(
  document: ManagedDocument,
  today: string,
): ManagedDocumentStatus {
  return document.expiryDate && document.expiryDate < today
    ? 'Expired'
    : document.status
}

function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function formatFileSize(value: number) {
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

function statusClass(status: ManagedDocumentStatus) {
  return status.toLowerCase().replaceAll(' ', '-')
}

function downloadFile(file: Blob, fileName: string) {
  const url = URL.createObjectURL(file)
  const anchor = window.document.createElement('a')
  anchor.href = url
  anchor.download = fileName.replace(/[^\w.-]+/g, '_')
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DocumentManagement() {
  const { activeOrganization } = useDemoSession()
  const { clients } = useClients()
  const { documents, createDocument, updateDocument, deleteDocument } =
    useDocuments()
  const [query, setQuery] = useSeededQuery()
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | ManagedDocumentCategory
  >('All')
  const [statusFilter, setStatusFilter] = useState<
    'All' | ManagedDocumentStatus
  >('All')
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [pageError, setPageError] = useState('')
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const [activeView, setActiveView] = useState<'library' | 'checklist'>(
    'library',
  )
  const [checklistClientId, setChecklistClientId] = useState('')
  const [checklistStore, setChecklistStore] =
    useState<DocumentChecklistStore>(readChecklistStore)

  const activeChecklistClientId =
    checklistClientId ||
    (clients.some((client) => client.id === checklistClientId)
      ? checklistClientId
      : clients[0]?.id ?? '')

  const getChecklistEntry = (itemId: string) =>
    checklistStore[activeOrganization.id]?.[activeChecklistClientId]?.[itemId] ?? {
      received: false,
      notes: '',
    }

  const updateChecklistEntry = (
    itemId: string,
    patch: Partial<DocumentChecklistEntry>,
  ) => {
    const current = getChecklistEntry(itemId)
    const nextStore: DocumentChecklistStore = {
      ...checklistStore,
      [activeOrganization.id]: {
        ...checklistStore[activeOrganization.id],
        [activeChecklistClientId]: {
          ...checklistStore[activeOrganization.id]?.[
            activeChecklistClientId
          ],
          [itemId]: { ...current, ...patch },
        },
      },
    }
    setChecklistStore(nextStore)
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(nextStore))
    } catch {
      setPageError('Could not save checklist progress in this browser.')
    }
  }

  const visibleDocuments = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return documents.filter((document) => {
      const client = clients.find((item) => item.id === document.clientId)
      const currentStatus = displayStatus(document, today)
      const matchesCategory =
        categoryFilter === 'All' || document.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All' || currentStatus === statusFilter
      const matchesQuery =
        !normalized ||
        [
          document.documentNumber,
          document.title,
          document.fileName,
          document.category,
          currentStatus,
          client?.name ?? '',
          client?.clientNumber ?? '',
          document.notes,
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesCategory && matchesStatus && matchesQuery
    })
  }, [categoryFilter, clients, documents, query, statusFilter, today])

  const verifiedCount = documents.filter(
    (document) => displayStatus(document, today) === 'Verified',
  ).length
  const needsUpdateCount = documents.filter((document) => {
    const currentStatus = displayStatus(document, today)
    return currentStatus === 'Needs update' || currentStatus === 'Expired'
  }).length
  const expiringSoonCount = documents.filter((document) => {
    if (!document.expiryDate || displayStatus(document, today) === 'Expired') {
      return false
    }
    const daysRemaining =
      (Date.parse(`${document.expiryDate}T00:00:00Z`) -
        Date.parse(`${today}T00:00:00Z`)) /
      86_400_000
    return daysRemaining >= 0 && daysRemaining <= 30
  }).length

  const submitForm = async (
    draft: ManagedDocumentDraft,
    file?: File,
  ) => {
    setPageError('')
    try {
      if (formMode.type === 'edit') {
        updateDocument(formMode.document.id, draft)
      } else {
        if (!file) {
          throw new Error('Choose a file before uploading the document.')
        }
        await createDocument(draft, file)
      }
      setFormMode({ type: 'closed' })
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : 'Could not save the document.',
      )
    }
  }

  const changeStatus = (document: ManagedDocument, status: ManagedDocumentStatus) => {
    setPageError('')
    try {
      updateDocument(document.id, { ...toDraft(document), status })
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : 'Could not update document status.',
      )
    }
  }

  const downloadDocument = async (document: ManagedDocument) => {
    setPageError('')
    try {
      const stored = await readDocumentFile(
        document.id,
        activeOrganization.id,
      )
      if (!stored) {
        throw new Error(
          'This file is not available in this browser. Upload the document again to restore it.',
        )
      }
      downloadFile(
        new Blob([stored.data], { type: stored.fileType }),
        stored.fileName,
      )
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : 'Could not download the document.',
      )
    }
  }

  const removeDocument = async (document: ManagedDocument) => {
    if (
      !window.confirm(
        `Delete ${document.documentNumber} (${document.title})? This cannot be undone.`,
      )
    ) {
      return
    }
    setPageError('')
    try {
      await deleteDocument(document.id)
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : 'Could not delete the document.',
      )
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">CLIENT DOCUMENT LIBRARY</span>
          <h1>Document Management</h1>
          <p>
            Organise client records, track verification and keep important
            finance documents close at hand.
          </p>
        </div>
        <button
          className="primary-button"
          onClick={() => {
            setPageError('')
            setFormMode({ type: 'create' })
          }}
          disabled={clients.length === 0}
        >
          <Icon name="plus" size={18} /> Upload document
        </button>
      </div>

      {clients.length === 0 && (
        <p className="document-prerequisite">
          Add a client in <Link to="/clients">Client Management</Link> before
          uploading a document.
        </p>
      )}

      {pageError && (
        <p className="document-error" role="alert">
          {pageError}
        </p>
      )}

      <div className="document-view-tabs" role="tablist" aria-label="Document management views">
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'library'}
          className={activeView === 'library' ? 'active' : ''}
          onClick={() => setActiveView('library')}
        >
          Document library
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'checklist'}
          className={activeView === 'checklist' ? 'active' : ''}
          onClick={() => setActiveView('checklist')}
        >
          Standard client checklist
        </button>
      </div>

      {activeView === 'checklist' ? (
        <section className="card document-checklist">
          <div className="document-checklist-toolbar">
            <div>
              <h2>Requisite Client Documents List</h2>
              <p>
                Lindok Capital access-to-finance and investment-readiness checklist.
              </p>
            </div>
            <label>
              <span>Client</span>
              <select
                aria-label="Checklist client"
                value={activeChecklistClientId}
                onChange={(event) => setChecklistClientId(event.target.value)}
              >
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="document-checklist-note">
            Sections A–E are collected during onboarding and diagnostic work;
            Section F is required after a funder issues terms. Re-verify
            validity-sensitive documents at submission.
          </p>
          {documentChecklistSections.map((section) => {
            const receivedCount = section.items.filter(
              (checklistItem) =>
                getChecklistEntry(checklistItem.id).received,
            ).length
            return (
              <section className="document-checklist-section" key={section.id}>
                <div className="document-checklist-section-heading">
                  <div>
                    <span>{section.id}</span>
                    <div>
                      <h3>{section.title}</h3>
                      <p>{section.description}</p>
                    </div>
                  </div>
                  <small>
                    {receivedCount}/{section.items.length} received · {section.stage}
                  </small>
                </div>
                <div
                  className="document-checklist-table-scroll"
                  role="region"
                  aria-label={`${section.id}. ${section.title}`}
                  tabIndex={0}
                >
                  <table className="document-checklist-table">
                    <thead>
                      <tr>
                        <th scope="col">#</th>
                        <th scope="col">Document</th>
                        <th scope="col">Required</th>
                        <th scope="col">Received</th>
                        <th scope="col">Notes / validity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.items.map((checklistItem) => {
                        const entry = getChecklistEntry(checklistItem.id)
                        const number = checklistItem.id.split('-')[1]
                        return (
                          <tr key={checklistItem.id}>
                            <td>{number}</td>
                            <td><strong>{checklistItem.document}</strong></td>
                            <td>
                              <span
                                className={`checklist-requirement ${checklistItem.required === 'Mandatory' ? 'mandatory' : 'conditional'}`}
                              >
                                {checklistItem.required}
                              </span>
                            </td>
                            <td>
                              <input
                                type="checkbox"
                                aria-label={`Received ${checklistItem.document}`}
                                checked={entry.received}
                                onChange={(event) =>
                                  updateChecklistEntry(checklistItem.id, {
                                    received: event.target.checked,
                                  })
                                }
                              />
                            </td>
                            <td>
                              <input
                                className="checklist-notes-input"
                                aria-label={`Notes for ${checklistItem.document}`}
                                value={entry.notes}
                                placeholder={checklistItem.validityNote || 'Add notes'}
                                onChange={(event) =>
                                  updateChecklistEntry(checklistItem.id, {
                                    notes: event.target.value,
                                  })
                                }
                              />
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )
          })}
        </section>
      ) : (
        <>
      <section
        className="client-summary assessment-summary document-summary"
        aria-label="Document library summary"
      >
        <div>
          <span>Total documents</span>
          <strong>{documents.length}</strong>
        </div>
        <div>
          <span>Verified</span>
          <strong>{verifiedCount}</strong>
        </div>
        <div>
          <span>Needs attention</span>
          <strong>{needsUpdateCount}</strong>
        </div>
        <div>
          <span>Expiring in 30 days</span>
          <strong>{expiringSoonCount}</strong>
        </div>
      </section>

      <section className="card document-library">
        <div className="document-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search documents"
              placeholder="Search title, client, reference or file name..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <label>
            <span className="sr-only">Document category filter</span>
            <select
              aria-label="Document category filter"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(
                  event.target.value as 'All' | ManagedDocumentCategory,
                )
              }
            >
              <option value="All">All categories</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Document status filter</span>
            <select
              aria-label="Document status filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as 'All' | ManagedDocumentStatus,
                )
              }
            >
              <option value="All">All statuses</option>
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
          <span className="document-count">
            {visibleDocuments.length} of {documents.length} documents
          </span>
        </div>

        <div
          className="document-table-scroll"
          role="region"
          aria-label="Client documents"
          tabIndex={0}
        >
          <table className="document-table">
            <caption className="sr-only">
              Client documents stored in this organisation
            </caption>
            <thead>
              <tr>
                <th scope="col">Reference</th>
                <th scope="col">Document</th>
                <th scope="col">Client</th>
                <th scope="col">Category</th>
                <th scope="col">Date received</th>
                <th scope="col">Expiry date</th>
                <th scope="col">Status</th>
                <th scope="col">File size</th>
                <th scope="col">Notes</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleDocuments.length === 0 ? (
                <tr>
                  <td className="document-empty" colSpan={10}>
                    {documents.length === 0
                      ? 'No documents yet. Upload a client document to start the library.'
                      : 'No documents match your search or filters.'}
                  </td>
                </tr>
              ) : (
                visibleDocuments.map((document) => {
                  const client = clients.find(
                    (item) => item.id === document.clientId,
                  )
                  const currentStatus = displayStatus(document, today)
                  return (
                    <tr key={document.id}>
                      <td className="document-reference">
                        {document.documentNumber}
                      </td>
                      <td className="document-name-cell">
                        <strong>{document.title}</strong>
                        <small>{document.fileName}</small>
                      </td>
                      <td>{client?.name ?? 'Client not in register'}</td>
                      <td>{document.category}</td>
                      <td>{formatDate(document.receivedDate)}</td>
                      <td>{formatDate(document.expiryDate)}</td>
                      <td>
                        <select
                          className={`document-status-select ${statusClass(currentStatus)}`}
                          aria-label={`Update ${document.title} status`}
                          value={currentStatus}
                          onChange={(event) =>
                            changeStatus(
                              document,
                              event.target.value as ManagedDocumentStatus,
                            )
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>{formatFileSize(document.fileSize)}</td>
                      <td className="document-notes" title={document.notes}>
                        {document.notes || '—'}
                      </td>
                      <td>
                        <div className="document-row-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            aria-label={`Download ${document.title}`}
                            onClick={() => void downloadDocument(document)}
                          >
                            Download
                          </button>
                          <button
                            type="button"
                            className="secondary-button"
                            aria-label={`Edit ${document.title}`}
                            onClick={() =>
                              setFormMode({ type: 'edit', document })
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger-button"
                            aria-label={`Delete ${document.title}`}
                            onClick={() => void removeDocument(document)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {formMode.type !== 'closed' && (
        <DocumentForm
          document={formMode.type === 'edit' ? formMode.document : undefined}
          clients={clients}
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={(draft, file) => void submitForm(draft, file)}
        />
      )}
        </>
      )}
    </>
  )
}
