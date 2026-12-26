import { FormTabs, RequirementsEditor } from '../RequirementsEditor'
import { useState, type FormEvent } from 'react'
import type {
  NewBusinessOpportunity,
  NewBusinessOpportunityDraft,
  NewBusinessStage,
} from '../../types/models'
import { Icon } from '../Icon'

type NewBusinessFormProps = {
  opportunity?: NewBusinessOpportunity
  onCancel: () => void
  onSubmit: (draft: NewBusinessOpportunityDraft) => void
}

const emptyDraft: NewBusinessOpportunityDraft = {
  businessName: '',
  sector: '',
  location: '',
  contactName: '',
  email: '',
  phone: '',
  assistanceNeeded: '',
  estimatedFundingAmount: 0,
  stage: 'New enquiry',
  source: '',
  notes: '',
}

const stages: NewBusinessStage[] = [
  'New enquiry',
  'Contacted',
  'Qualified',
  'Proposal sent',
  'Engaged',
  'Closed - won',
  'Closed - lost',
]

export function NewBusinessForm({
  opportunity,
  onCancel,
  onSubmit,
}: NewBusinessFormProps) {
  const [draft, setDraft] = useState<NewBusinessOpportunityDraft>(
    opportunity
      ? {
          businessName: opportunity.businessName,
          sector: opportunity.sector,
          location: opportunity.location,
          contactName: opportunity.contactName,
          email: opportunity.email,
          phone: opportunity.phone,
          assistanceNeeded: opportunity.assistanceNeeded,
          estimatedFundingAmount: opportunity.estimatedFundingAmount,
          stage: opportunity.stage,
          source: opportunity.source,
          notes: opportunity.notes,
          requirements: opportunity.requirements ?? [],
        }
      : emptyDraft,
  )

  const [tab, setTab] = useState<'details' | 'requirements'>('details')

  const updateDraft = <K extends keyof NewBusinessOpportunityDraft>(
    field: K,
    value: NewBusinessOpportunityDraft[K],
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
        className="modal-card new-business-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-business-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">ADVISORY PIPELINE</span>
            <h2 id="new-business-form-title">
              {opportunity ? 'Edit business opportunity' : 'Add business opportunity'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close business opportunity form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit} onInvalidCapture={() => setTab('details')}>
          <FormTabs
            tabs={[
              { id: 'details', label: 'Details' },
              {
                id: 'requirements',
                label: `Requirements (${draft.requirements?.length ?? 0})`,
              },
            ]}
            active={tab}
            onChange={setTab}
          />
          <div hidden={tab !== 'details'}>
          <div className="form-section new-business-form-section">
            <h3>Business and contact</h3>
            <div className="form-grid">
              <label>
                <span>Business name *</span>
                <input
                  value={draft.businessName}
                  onChange={(event) =>
                    updateDraft('businessName', event.target.value)
                  }
                  required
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
                <span>Email address</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(event) => updateDraft('email', event.target.value)}
                />
              </label>
              <label>
                <span>Phone number</span>
                <input
                  value={draft.phone}
                  onChange={(event) => updateDraft('phone', event.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="form-section new-business-form-section">
            <h3>Advisory opportunity</h3>
            <div className="form-grid">
              <label>
                <span>Pipeline stage *</span>
                <select
                  value={draft.stage}
                  onChange={(event) =>
                    updateDraft('stage', event.target.value as NewBusinessStage)
                  }
                >
                  {stages.map((stage) => (
                    <option key={stage}>{stage}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Estimated funding need (KES)</span>
                <input
                  type="number"
                  min="0"
                  value={draft.estimatedFundingAmount}
                  onChange={(event) =>
                    updateDraft('estimatedFundingAmount', Number(event.target.value))
                  }
                />
              </label>
              <label>
                <span>Lead source</span>
                <input
                  value={draft.source}
                  onChange={(event) => updateDraft('source', event.target.value)}
                  placeholder="Referral, event, website..."
                />
              </label>
              <label className="form-grid-full">
                <span>Consulting or advisory support needed</span>
                <textarea
                  value={draft.assistanceNeeded}
                  onChange={(event) =>
                    updateDraft('assistanceNeeded', event.target.value)
                  }
                  rows={3}
                />
              </label>
              <label className="form-grid-full">
                <span>Internal notes</span>
                <textarea
                  value={draft.notes}
                  onChange={(event) => updateDraft('notes', event.target.value)}
                  rows={3}
                />
              </label>
            </div>
          </div>

          </div>
          <div hidden={tab !== 'requirements'} className="form-section new-business-form-section">
            <RequirementsEditor
              subject="business opportunity"
              requirements={draft.requirements ?? []}
              onChange={(requirements) =>
                setDraft((current) => ({ ...current, requirements }))
              }
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {opportunity ? 'Save changes' : 'Add opportunity'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
