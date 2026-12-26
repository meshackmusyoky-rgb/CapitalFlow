import { useState, type FormEvent } from 'react'
import type {
  Client,
  ManagedDocument,
  ManagedDocumentCategory,
  ManagedDocumentDraft,
  ManagedDocumentStatus,
} from '../../types/models'
import { Icon } from '../Icon'

type DocumentFormProps = {
  document?: ManagedDocument
  clients: Client[]
  onCancel: () => void
  onSubmit: (draft: ManagedDocumentDraft, file?: File) => void
}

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

export function DocumentForm({
  document,
  clients,
  onCancel,
  onSubmit,
}: DocumentFormProps) {
  const [file, setFile] = useState<File>()
  const [fileError, setFileError] = useState('')
  const [draft, setDraft] = useState<ManagedDocumentDraft>(
    document
      ? {
          clientId: document.clientId,
          title: document.title,
          category: document.category,
          status: document.status,
          receivedDate: document.receivedDate,
          expiryDate: document.expiryDate,
          notes: document.notes,
        }
      : {
          clientId: clients[0]?.id ?? '',
          title: '',
          category: 'Other',
          status: 'Received',
          receivedDate: '',
          expiryDate: '',
          notes: '',
        },
  )

  const update = <K extends keyof ManagedDocumentDraft>(
    field: K,
    value: ManagedDocumentDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!document && !file) {
      setFileError('Choose a file before uploading the document.')
      return
    }
    setFileError('')
    onSubmit(draft, file)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card document-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">CLIENT DOCUMENTS</span>
            <h2 id="document-form-title">
              {document ? 'Edit document details' : 'Upload a document'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close document form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Document information</h3>
            <div className="form-grid">
              <label>
                <span>Client *</span>
                <select
                  value={draft.clientId}
                  onChange={(event) => update('clientId', event.target.value)}
                  required
                >
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Document title *</span>
                <input
                  value={draft.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="e.g. FY2025 audited financial statements"
                  required
                />
              </label>
              <label>
                <span>Category *</span>
                <select
                  value={draft.category}
                  onChange={(event) =>
                    update(
                      'category',
                      event.target.value as ManagedDocumentCategory,
                    )
                  }
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    update(
                      'status',
                      event.target.value as ManagedDocumentStatus,
                    )
                  }
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Date received *</span>
                <input
                  type="date"
                  value={draft.receivedDate}
                  onChange={(event) =>
                    update('receivedDate', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                <span>Expiry date</span>
                <input
                  type="date"
                  value={draft.expiryDate}
                  onChange={(event) => update('expiryDate', event.target.value)}
                />
              </label>
              {!document && (
                <label className="form-grid-full document-file-field">
                  <span>Choose file *</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png"
                    onChange={(event) => {
                      const selectedFile = event.target.files?.[0]
                      setFile(selectedFile)
                      setFileError('')
                      if (selectedFile && !draft.title) {
                        update(
                          'title',
                          selectedFile.name.replace(/\.[^.]+$/, ''),
                        )
                      }
                    }}
                  />
                  <small>
                    PDF, Word, Excel, CSV and image files are supported. Files
                    remain in this browser.
                  </small>
                  {fileError && (
                    <small className="document-form-error" role="alert">
                      {fileError}
                    </small>
                  )}
                </label>
              )}
              {document && (
                <div className="form-grid-full document-current-file">
                  <span>Stored file</span>
                  <strong>{document.fileName}</strong>
                  <small>To replace this file, upload a new document record.</small>
                </div>
              )}
              <label className="form-grid-full">
                <span>Notes</span>
                <textarea
                  rows={3}
                  value={draft.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  placeholder="Add context, verification details or follow-up notes"
                />
              </label>
            </div>
          </div>

          <div className="document-local-notice">
            This demo stores document files locally in this browser. They are
            not uploaded to a server or shared with other devices.
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {document ? 'Save changes' : 'Upload document'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
