import { RequirementsList } from '../RequirementsEditor'
import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useNewBusiness } from '../../context/useNewBusiness'
import type {
  NewBusinessOpportunity,
  NewBusinessOpportunityDraft,
  NewBusinessStage,
} from '../../types/models'
import { Icon } from '../Icon'
import { NewBusinessForm } from './NewBusinessForm'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; opportunity: NewBusinessOpportunity }

const stages: NewBusinessStage[] = [
  'New enquiry',
  'Contacted',
  'Qualified',
  'Proposal sent',
  'Engaged',
  'Closed - won',
  'Closed - lost',
]

function toDraft(
  opportunity: NewBusinessOpportunity,
): NewBusinessOpportunityDraft {
  const {
    businessName,
    sector,
    location,
    contactName,
    email,
    phone,
    assistanceNeeded,
    estimatedFundingAmount,
    stage,
    source,
    notes,
  } = opportunity
  return {
    businessName,
    sector,
    location,
    contactName,
    email,
    phone,
    assistanceNeeded,
    estimatedFundingAmount,
    stage,
    source,
    notes,
  }
}

function formatCurrency(value: number) {
  if (value === 0) return 'Not specified'
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

export function NewBusinessManagement() {
  const {
    opportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity,
  } = useNewBusiness()
  const [query, setQuery] = useSeededQuery()
  const [stageFilter, setStageFilter] = useState<'All' | NewBusinessStage>('All')
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [selectedId, setSelectedId] = useState<string | undefined>(
    opportunities[0]?.id,
  )

  const visibleOpportunities = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return opportunities.filter((opportunity) => {
      const matchesStage = stageFilter === 'All' || opportunity.stage === stageFilter
      const matchesQuery =
        !normalized ||
        [
          opportunity.businessName,
          opportunity.contactName,
          opportunity.sector,
          opportunity.location,
          opportunity.assistanceNeeded,
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesStage && matchesQuery
    })
  }, [opportunities, query, stageFilter])

  const selectedOpportunity =
    opportunities.find((item) => item.id === selectedId) ??
    visibleOpportunities[0]
  const activeCount = opportunities.filter(
    (item) => item.stage !== 'Closed - won' && item.stage !== 'Closed - lost',
  ).length

  const submitForm = (draft: NewBusinessOpportunityDraft) => {
    if (formMode.type === 'edit') {
      updateOpportunity(formMode.opportunity.id, draft)
    } else {
      const created = createOpportunity(draft)
      setSelectedId(created.id)
    }
    setFormMode({ type: 'closed' })
  }

  const removeSelected = () => {
    if (
      selectedOpportunity &&
      window.confirm(
        `Delete ${selectedOpportunity.businessName}? This cannot be undone.`,
      )
    ) {
      deleteOpportunity(selectedOpportunity.id)
      setSelectedId(undefined)
    }
  }

  const changeStage = (stage: NewBusinessStage) => {
    if (selectedOpportunity) {
      updateOpportunity(selectedOpportunity.id, {
        ...toDraft(selectedOpportunity),
        stage,
      })
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">ADVISORY PIPELINE</span>
          <h1>New Business Opportunities</h1>
          <p>
            Track prospective businesses seeking consulting and advisory support
            to access finance.
          </p>
        </div>
        <button
          className="primary-button"
          onClick={() => setFormMode({ type: 'create' })}
        >
          <Icon name="plus" size={18} /> Add opportunity
        </button>
      </div>

      <section
        className="client-summary assessment-summary"
        aria-label="New business pipeline summary"
      >
        <div>
          <span>Total opportunities</span>
          <strong>{opportunities.length}</strong>
        </div>
        <div>
          <span>Active pipeline</span>
          <strong>{activeCount}</strong>
        </div>
        <div>
          <span>Engaged</span>
          <strong>
            {opportunities.filter((item) => item.stage === 'Engaged').length}
          </strong>
        </div>
      </section>

      <div className="opportunity-layout">
        <section className="card opportunity-list-panel">
          <div className="client-toolbar opportunity-toolbar">
            <div className="client-search">
              <Icon name="search" size={18} />
              <input
                aria-label="Search new business opportunities"
                placeholder="Search business, contact, sector or support..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <label>
              <span className="sr-only">Pipeline stage filter</span>
              <select
                aria-label="Pipeline stage filter"
                value={stageFilter}
                onChange={(event) =>
                  setStageFilter(event.target.value as 'All' | NewBusinessStage)
                }
              >
                <option value="All">All stages</option>
                {stages.map((stage) => (
                  <option key={stage}>{stage}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="opportunity-list">
            {visibleOpportunities.length === 0 ? (
              <div className="empty-state">
                <span className="placeholder-icon">
                  <Icon name="pipeline" size={24} />
                </span>
                <strong>No business opportunities found</strong>
                <p>Adjust your search or add a new business opportunity.</p>
              </div>
            ) : (
              visibleOpportunities.map((opportunity) => (
                <button
                  type="button"
                  key={opportunity.id}
                  className={`opportunity-list-item ${selectedOpportunity?.id === opportunity.id ? 'selected' : ''}`}
                  onClick={() => setSelectedId(opportunity.id)}
                >
                  <span className="opportunity-list-icon new-business-list-icon">
                    <Icon name="pipeline" size={17} />
                  </span>
                  <span className="opportunity-list-copy">
                    <strong>{opportunity.businessName}</strong>
                    <small>
                      {opportunity.contactName} · {opportunity.sector}
                    </small>
                  </span>
                  <span className="new-business-stage">{opportunity.stage}</span>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="card opportunity-details-panel">
          {!selectedOpportunity ? (
            <div className="empty-state">
              <span className="placeholder-icon">
                <Icon name="pipeline" size={24} />
              </span>
              <strong>Select a business opportunity</strong>
              <p>Choose an entry to review its advisory and contact details.</p>
            </div>
          ) : (
            <>
              <div className="opportunity-details-heading">
                <div>
                  <span className="eyebrow">{selectedOpportunity.sector}</span>
                  <h2>{selectedOpportunity.businessName}</h2>
                  <p>{selectedOpportunity.location}</p>
                </div>
                <div className="funder-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      setFormMode({ type: 'edit', opportunity: selectedOpportunity })
                    }
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={removeSelected}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="opportunity-facts new-business-facts">
                <div>
                  <span>Pipeline stage</span>
                  <select
                    aria-label="Update pipeline stage"
                    value={selectedOpportunity.stage}
                    onChange={(event) =>
                      changeStage(event.target.value as NewBusinessStage)
                    }
                  >
                    {stages.map((stage) => (
                      <option key={stage}>{stage}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <span>Estimated funding need</span>
                  <strong>
                    {formatCurrency(selectedOpportunity.estimatedFundingAmount)}
                  </strong>
                </div>
                <div>
                  <span>Primary contact</span>
                  <strong>{selectedOpportunity.contactName}</strong>
                </div>
                <div>
                  <span>Email</span>
                  <strong>{selectedOpportunity.email || 'Not specified'}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{selectedOpportunity.phone || 'Not specified'}</strong>
                </div>
                <div>
                  <span>Lead source</span>
                  <strong>{selectedOpportunity.source || 'Not specified'}</strong>
                </div>
              </div>
              <div className="opportunity-detail-text">
                <div>
                  <span>Consulting or advisory support needed</span>
                  <p>
                    {selectedOpportunity.assistanceNeeded ||
                      'No support requirements recorded.'}
                  </p>
                </div>
                <div className="requirements-block">
                  <span>
                    Requirements ({selectedOpportunity.requirements?.length ?? 0})
                  </span>
                  <RequirementsList requirements={selectedOpportunity.requirements} />
                </div>
                <div>
                  <span>Internal notes</span>
                  <p>{selectedOpportunity.notes || 'No notes recorded.'}</p>
                </div>
              </div>
              <p className="demo-notice new-business-notice">
                This pipeline tracks prospective advisory engagements; it is
                separate from funding programmes listed in Funding Opportunities.
              </p>
            </>
          )}
        </section>
      </div>

      {formMode.type !== 'closed' && (
        <NewBusinessForm
          opportunity={formMode.type === 'edit' ? formMode.opportunity : undefined}
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submitForm}
        />
      )}
    </>
  )
}
