import { useState, type FormEvent } from 'react'
import type {
  Client,
  FundingPipelineRecord,
  FundingPipelineRecordDraft,
  FundingPipelineStage,
} from '../../types/models'
import { Icon } from '../Icon'

type FundingPipelineFormProps = {
  record?: FundingPipelineRecord
  clients: Client[]
  onCancel: () => void
  onSubmit: (draft: FundingPipelineRecordDraft) => void
}

const stages: FundingPipelineStage[] = [
  'Scouting',
  'Diagnostic',
  'Proposal Prep',
  'Funder Engagement',
  'Disbursed',
  'On Hold',
  'Lost',
]

export function FundingPipelineForm({
  record,
  clients,
  onCancel,
  onSubmit,
}: FundingPipelineFormProps) {
  const initialClientId = record?.clientId ?? clients[0]?.id ?? ''
  const initialClient = clients.find((client) => client.id === initialClientId)
  const [draft, setDraft] = useState<FundingPipelineRecordDraft>(
    record
      ? {
          clientId: record.clientId,
          clientTier: record.clientTier,
          stage: record.stage,
          dateOnboarded: record.dateOnboarded,
          fundingNeed: record.fundingNeed,
          fundabilityScore: record.fundabilityScore,
          nextAction: record.nextAction,
          nextActionDate: record.nextActionDate,
          notes: record.notes,
        }
      : {
          clientId: initialClientId,
          clientTier: '',
          stage: 'Scouting',
          dateOnboarded: initialClient?.createdAt.slice(0, 10) ?? '',
          fundingNeed: initialClient?.fundingAmount ?? 0,
          fundabilityScore: null,
          nextAction: '',
          nextActionDate: '',
          notes: '',
        },
  )

  const update = <K extends keyof FundingPipelineRecordDraft>(
    field: K,
    value: FundingPipelineRecordDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card funding-pipeline-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pipeline-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">FUNDING PIPELINE</span>
            <h2 id="pipeline-form-title">
              {record ? 'Edit pipeline record' : 'Add client to pipeline'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close pipeline form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Client and pipeline stage</h3>
            <div className="form-grid">
              <label>
                <span>Client *</span>
                <select
                  value={draft.clientId}
                  disabled={Boolean(record)}
                  onChange={(event) => {
                    const client = clients.find(
                      (item) => item.id === event.target.value,
                    )
                    setDraft((current) => ({
                      ...current,
                      clientId: event.target.value,
                      fundingNeed:
                        client?.fundingAmount ?? current.fundingNeed,
                    }))
                  }}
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
                <span>Client tier</span>
                <input
                  value={draft.clientTier}
                  onChange={(event) => update('clientTier', event.target.value)}
                  placeholder="e.g. Growth"
                />
              </label>
              <label>
                <span>Pipeline stage *</span>
                <select
                  value={draft.stage}
                  onChange={(event) =>
                    update('stage', event.target.value as FundingPipelineStage)
                  }
                >
                  {stages.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Date onboarded</span>
                <input
                  type="date"
                  value={draft.dateOnboarded}
                  required
                  onChange={(event) =>
                    update('dateOnboarded', event.target.value)
                  }
                />
              </label>
              <label>
                <span>Funding need (KES) *</span>
                <input
                  type="number"
                  min="0"
                  value={draft.fundingNeed}
                  onChange={(event) =>
                    update('fundingNeed', Number(event.target.value))
                  }
                  required
                />
              </label>
              <label>
                <span>Fundability score (0-100)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={draft.fundabilityScore ?? ''}
                  onChange={(event) =>
                    update(
                      'fundabilityScore',
                      event.target.value === ''
                        ? null
                        : Number(event.target.value),
                    )
                  }
                  placeholder="Not assessed"
                />
              </label>
            </div>
          </div>

          <div className="form-section">
            <h3>Next action and notes</h3>
            <div className="form-grid">
              <label>
                <span>Next action</span>
                <input
                  value={draft.nextAction}
                  onChange={(event) => update('nextAction', event.target.value)}
                  placeholder="e.g. Request latest management accounts"
                />
              </label>
              <label>
                <span>Next action date</span>
                <input
                  type="date"
                  value={draft.nextActionDate}
                  onChange={(event) =>
                    update('nextActionDate', event.target.value)
                  }
                />
              </label>
              <label className="form-grid-full">
                <span>Notes</span>
                <textarea
                  rows={3}
                  value={draft.notes}
                  onChange={(event) => update('notes', event.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {record ? 'Save changes' : 'Add to pipeline'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
