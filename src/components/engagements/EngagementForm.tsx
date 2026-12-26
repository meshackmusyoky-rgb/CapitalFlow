import { useState, type FormEvent } from 'react'
import type {
  Client,
  Engagement,
  EngagementDraft,
  EngagementStatus,
  EngagementType,
} from '../../types/models'
import { Icon } from '../Icon'

type EngagementFormProps = {
  engagement?: Engagement
  clients: Client[]
  onCancel: () => void
  onSubmit: (draft: EngagementDraft) => void
}

const types: EngagementType[] = [
  'Access to finance',
  'Investment readiness',
  'Assessment',
  'Proposal',
  'Due diligence',
  'Other',
]

const statuses: EngagementStatus[] = [
  'Planning',
  'Active',
  'On hold',
  'Completed',
  'Cancelled',
]

export function EngagementForm({
  engagement,
  clients,
  onCancel,
  onSubmit,
}: EngagementFormProps) {
  const [draft, setDraft] = useState<EngagementDraft>(
    engagement
      ? {
          clientId: engagement.clientId,
          title: engagement.title,
          type: engagement.type,
          status: engagement.status,
          lead: engagement.lead,
          startDate: engagement.startDate,
          targetDate: engagement.targetDate,
          description: engagement.description,
        }
      : {
          clientId: clients[0]?.id ?? '',
          title: '',
          type: 'Access to finance',
          status: 'Planning',
          lead: '',
          startDate: '',
          targetDate: '',
          description: '',
        },
  )

  const update = <K extends keyof EngagementDraft>(
    field: K,
    value: EngagementDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card engagement-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="engagement-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">CLIENT ENGAGEMENT</span>
            <h2 id="engagement-form-title">
              {engagement ? 'Edit engagement' : 'Create engagement'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close engagement form"
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Engagement details</h3>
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
                <span>Engagement title *</span>
                <input
                  value={draft.title}
                  onChange={(event) => update('title', event.target.value)}
                  required
                  placeholder="e.g. Working capital access programme"
                />
              </label>
              <label>
                <span>Engagement type *</span>
                <select
                  value={draft.type}
                  onChange={(event) =>
                    update('type', event.target.value as EngagementType)
                  }
                >
                  {types.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    update('status', event.target.value as EngagementStatus)
                  }
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Engagement lead</span>
                <input
                  value={draft.lead}
                  onChange={(event) => update('lead', event.target.value)}
                  placeholder="Team member"
                />
              </label>
              <label>
                <span>Start date</span>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(event) => update('startDate', event.target.value)}
                />
              </label>
              <label>
                <span>Target date</span>
                <input
                  type="date"
                  value={draft.targetDate}
                  onChange={(event) => update('targetDate', event.target.value)}
                />
              </label>
              <label className="form-grid-full">
                <span>Description / scope</span>
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(event) =>
                    update('description', event.target.value)
                  }
                  placeholder="Engagement objectives, scope and key context"
                />
              </label>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {engagement ? 'Save changes' : 'Create engagement'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
