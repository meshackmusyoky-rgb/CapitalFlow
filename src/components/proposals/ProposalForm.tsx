import { useState, type FormEvent } from 'react'
import type {
  ConsultancyProposal,
  ConsultancyProposalDraft,
  NewBusinessOpportunity,
  ProposalStatus,
} from '../../types/models'
import { Icon } from '../Icon'

type ProposalFormProps = {
  proposal?: ConsultancyProposal
  opportunities: NewBusinessOpportunity[]
  onCancel: () => void
  onSubmit: (draft: ConsultancyProposalDraft) => Promise<void>
}

const statuses: ProposalStatus[] = [
  'Draft',
  'Sent',
  'Accepted',
  'Declined',
  'Expired',
]

export function ProposalForm({
  proposal,
  opportunities,
  onCancel,
  onSubmit,
}: ProposalFormProps) {
  const [draft, setDraft] = useState<ConsultancyProposalDraft>(
    proposal
      ? {
          proposalType: 'consultancy',
          newBusinessOpportunityId: proposal.newBusinessOpportunityId,
          title: proposal.title,
          status: proposal.status,
          proposalDate: proposal.proposalDate,
          validUntil: proposal.validUntil,
          executiveSummary: proposal.executiveSummary,
          scopeOfWork: proposal.scopeOfWork,
          deliverables: proposal.deliverables,
          timeline: proposal.timeline,
          professionalFees: proposal.professionalFees,
          paymentTerms: proposal.paymentTerms,
          notes: proposal.notes,
        }
      : {
          proposalType: 'consultancy',
          newBusinessOpportunityId: opportunities[0]?.id ?? '',
          title: '',
          status: 'Draft',
          proposalDate: '',
          validUntil: '',
          executiveSummary: '',
          scopeOfWork: '',
          deliverables: '',
          timeline: '',
          professionalFees: 0,
          paymentTerms: '',
          notes: '',
        },
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const updateDraft = <K extends keyof ConsultancyProposalDraft>(
    field: K,
    value: ConsultancyProposalDraft[K],
  ) => {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await onSubmit(draft)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Could not save this proposal. Try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card proposal-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">PROPOSAL BANK</span>
            <h2 id="proposal-form-title">
              {proposal ? 'Edit proposal' : 'Create proposal'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close proposal form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-section proposal-form-section">
            <h3>Proposal details</h3>
            <div className="form-grid">
              <label className="form-grid-full">
                <span>Proposal title *</span>
                <input
                  value={draft.title}
                  onChange={(event) => updateDraft('title', event.target.value)}
                  required
                />
              </label>
              <label>
                <span>Business opportunity *</span>
                <select
                  value={draft.newBusinessOpportunityId}
                  onChange={(event) =>
                    updateDraft('newBusinessOpportunityId', event.target.value)
                  }
                  required
                >
                  {opportunities.map((opportunity) => (
                    <option key={opportunity.id} value={opportunity.id}>
                      {opportunity.businessName}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    updateDraft('status', event.target.value as ProposalStatus)
                  }
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Proposal date *</span>
                <input
                  type="date"
                  value={draft.proposalDate}
                  onChange={(event) =>
                    updateDraft('proposalDate', event.target.value)
                  }
                  required
                />
              </label>
              <label>
                <span>Valid until *</span>
                <input
                  type="date"
                  value={draft.validUntil}
                  onChange={(event) =>
                    updateDraft('validUntil', event.target.value)
                  }
                  required
                />
              </label>
              <label className="form-grid-full">
                <span>Executive summary</span>
                <textarea
                  value={draft.executiveSummary}
                  onChange={(event) =>
                    updateDraft('executiveSummary', event.target.value)
                  }
                  rows={3}
                />
              </label>
            </div>
          </div>

          <div className="form-section proposal-form-section">
            <h3>Scope and delivery</h3>
            <div className="form-grid">
              <label className="form-grid-full">
                <span>Scope of work *</span>
                <textarea
                  value={draft.scopeOfWork}
                  onChange={(event) =>
                    updateDraft('scopeOfWork', event.target.value)
                  }
                  rows={4}
                  required
                />
              </label>
              <label className="form-grid-full">
                <span>Deliverables *</span>
                <textarea
                  value={draft.deliverables}
                  onChange={(event) =>
                    updateDraft('deliverables', event.target.value)
                  }
                  rows={3}
                  required
                />
              </label>
              <label>
                <span>Estimated timeline *</span>
                <input
                  value={draft.timeline}
                  onChange={(event) => updateDraft('timeline', event.target.value)}
                  placeholder="e.g. Four weeks from engagement start"
                  required
                />
              </label>
              <label>
                <span>Professional fees (KES) *</span>
                <input
                  type="number"
                  min="0"
                  value={draft.professionalFees}
                  onChange={(event) =>
                    updateDraft('professionalFees', Number(event.target.value))
                  }
                  required
                />
              </label>
              <label className="form-grid-full">
                <span>Payment terms *</span>
                <textarea
                  value={draft.paymentTerms}
                  onChange={(event) =>
                    updateDraft('paymentTerms', event.target.value)
                  }
                  rows={2}
                  required
                />
              </label>
              <label className="form-grid-full">
                <span>Internal notes</span>
                <textarea
                  value={draft.notes}
                  onChange={(event) => updateDraft('notes', event.target.value)}
                  rows={2}
                />
              </label>
            </div>
          </div>

          {error && (
            <p className="proposal-import-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving
                ? 'Saving proposal...'
                : proposal
                  ? 'Save changes'
                  : 'Create proposal'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
