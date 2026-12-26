import { useState, type FormEvent } from 'react'
import type { Client, ClientDraft, ClientStatus } from '../../types/models'
import { Icon } from '../Icon'

type ClientFormProps = {
  client?: Client
  onCancel: () => void
  onSubmit: (draft: ClientDraft) => void
}

const emptyDraft: ClientDraft = {
  name: '',
  sector: '',
  status: 'Registered',
  registrationNumber: '',
  location: '',
  description: '',
  contactName: '',
  email: '',
  phone: '',
  fundingAmount: 0,
  fundingPurpose: '',
  instrument: '',
}

export function ClientForm({
  client,
  onCancel,
  onSubmit,
}: ClientFormProps) {
  const [draft, setDraft] = useState<ClientDraft>(
    client
      ? {
          name: client.name,
          sector: client.sector,
          status: client.status,
          registrationNumber: client.registrationNumber,
          location: client.location,
          description: client.description,
          contactName: client.contactName,
          email: client.email,
          phone: client.phone,
          fundingAmount: client.fundingAmount,
          fundingPurpose: client.fundingPurpose,
          instrument: client.instrument,
        }
      : emptyDraft,
  )

  const updateDraft = <K extends keyof ClientDraft>(
    field: K,
    value: ClientDraft[K],
  ) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card client-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">CLIENT REGISTER</span>
            <h2 id="client-form-title">
              {client ? 'Edit client profile' : 'Register a new client'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close client form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Business profile</h3>
            <div className="form-grid">
              <label>
                <span>Business name *</span>
                <input
                  value={draft.name}
                  onChange={(event) => updateDraft('name', event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Registration number</span>
                <input
                  value={draft.registrationNumber}
                  onChange={(event) =>
                    updateDraft('registrationNumber', event.target.value)
                  }
                />
              </label>
              <label>
                <span>Sector *</span>
                <input
                  value={draft.sector}
                  onChange={(event) => updateDraft('sector', event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Location *</span>
                <input
                  value={draft.location}
                  onChange={(event) =>
                    updateDraft('location', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                <span>Client status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    updateDraft(
                      'status',
                      event.target.value as ClientStatus,
                    )
                  }
                >
                  <option value="Lead">Lead</option>
                  <option value="Registered">Registered</option>
                  <option value="Assessing">Assessing</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
              <label className="form-grid-full">
                <span>Business description</span>
                <textarea
                  value={draft.description}
                  onChange={(event) =>
                    updateDraft('description', event.target.value)
                  }
                  rows={3}
                />
              </label>
            </div>
          </div>

          <div className="form-section">
            <h3>Primary contact</h3>
            <div className="form-grid">
              <label>
                <span>Contact name *</span>
                <input
                  value={draft.contactName}
                  onChange={(event) =>
                    updateDraft('contactName', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                <span>Email address *</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(event) =>
                    updateDraft('email', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                <span>Phone number *</span>
                <input
                  value={draft.phone}
                  onChange={(event) => updateDraft('phone', event.target.value)}
                  required
                />
              </label>
            </div>
          </div>

          <div className="form-section">
            <h3>Funding need</h3>
            <div className="form-grid">
              <label>
                <span>Amount sought (KES)</span>
                <input
                  type="number"
                  min="0"
                  value={draft.fundingAmount}
                  onChange={(event) =>
                    updateDraft(
                      'fundingAmount',
                      Number(event.target.value),
                    )
                  }
                />
              </label>
              <label>
                <span>Preferred instrument</span>
                <input
                  value={draft.instrument}
                  onChange={(event) =>
                    updateDraft('instrument', event.target.value)
                  }
                />
              </label>
              <label className="form-grid-full">
                <span>Purpose of funding</span>
                <textarea
                  value={draft.fundingPurpose}
                  onChange={(event) =>
                    updateDraft('fundingPurpose', event.target.value)
                  }
                  rows={3}
                />
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {client ? 'Save changes' : 'Register client'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
