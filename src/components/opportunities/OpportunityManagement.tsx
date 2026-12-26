import { RequirementsList } from '../RequirementsEditor'
import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useFunders } from '../../context/useFunders'
import { useOpportunities } from '../../context/useOpportunities'
import type {
  FundingOpportunity,
  FundingOpportunityDraft,
  OpportunityStatus,
} from '../../types/models'
import { Icon } from '../Icon'
import { OpportunityForm } from './OpportunityForm'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; opportunity: FundingOpportunity }

function formatCurrency(value: number) {
  if (value === 0) return 'Not specified'
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string) {
  if (!value) return 'Not specified'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

export function OpportunityManagement() {
  const {
    opportunities,
    createOpportunity,
    updateOpportunity,
    deleteOpportunity,
  } = useOpportunities()
  const { funders, products } = useFunders()
  const [query, setQuery] = useSeededQuery()
  const [statusFilter, setStatusFilter] = useState<'All' | OpportunityStatus>(
    'All',
  )
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [selectedId, setSelectedId] = useState<string | undefined>(
    opportunities[0]?.id,
  )

  const visibleOpportunities = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return opportunities.filter((opportunity) => {
      const funder = funders.find(
        (item) => item.id === opportunity.funderId,
      )
      const matchesStatus =
        statusFilter === 'All' || opportunity.status === statusFilter
      const matchesQuery =
        !normalized ||
        [
          opportunity.title,
          opportunity.sectors,
          opportunity.geographicCoverage,
          funder?.name ?? '',
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesStatus && matchesQuery
    })
  }, [funders, opportunities, query, statusFilter])

  const selectedOpportunity =
    opportunities.find((item) => item.id === selectedId) ??
    visibleOpportunities[0]
  const selectedFunder = funders.find(
    (funder) => funder.id === selectedOpportunity?.funderId,
  )
  const selectedProduct = products.find(
    (product) => product.id === selectedOpportunity?.productId,
  )

  const submitForm = (draft: FundingOpportunityDraft) => {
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
        `Delete ${selectedOpportunity.title}? This cannot be undone.`,
      )
    ) {
      deleteOpportunity(selectedOpportunity.id)
      setSelectedId(undefined)
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">FUNDING PIPELINE</span>
          <h1>Funding Opportunities</h1>
          <p>Track funding programmes and their application requirements.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => setFormMode({ type: 'create' })}
        >
          <Icon name="plus" size={18} /> Add opportunity
        </button>
      </div>

      <section className="client-summary assessment-summary" aria-label="Opportunity summary">
        <div>
          <span>Total opportunities</span>
          <strong>{opportunities.length}</strong>
        </div>
        <div>
          <span>Open</span>
          <strong>{opportunities.filter((item) => item.status === 'Open').length}</strong>
        </div>
        <div>
          <span>Rolling</span>
          <strong>{opportunities.filter((item) => item.status === 'Rolling').length}</strong>
        </div>
      </section>

      <div className="opportunity-layout">
        <section className="card opportunity-list-panel">
          <div className="client-toolbar opportunity-toolbar">
            <div className="client-search">
              <Icon name="search" size={18} />
              <input
                aria-label="Search opportunities"
                placeholder="Search title, funder, sector or location..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <label>
              <span className="sr-only">Opportunity status</span>
              <select
                aria-label="Opportunity status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as 'All' | OpportunityStatus,
                  )
                }
              >
                <option value="All">All statuses</option>
                <option>Open</option>
                <option>Rolling</option>
                <option>Closed</option>
              </select>
            </label>
          </div>
          <div className="opportunity-list">
            {visibleOpportunities.length === 0 ? (
              <div className="empty-state">
                <span className="placeholder-icon">
                  <Icon name="opportunity" size={24} />
                </span>
                <strong>No opportunities found</strong>
                <p>Adjust your search or add a funding opportunity.</p>
              </div>
            ) : (
              visibleOpportunities.map((opportunity) => {
                const funder = funders.find(
                  (item) => item.id === opportunity.funderId,
                )
                return (
                  <button
                    type="button"
                    key={opportunity.id}
                    className={`opportunity-list-item ${selectedOpportunity?.id === opportunity.id ? 'selected' : ''}`}
                    onClick={() => setSelectedId(opportunity.id)}
                  >
                    <span className="opportunity-list-icon">
                      <Icon name="opportunity" size={17} />
                    </span>
                    <span className="opportunity-list-copy">
                      <strong>{opportunity.title}</strong>
                      <small>{funder?.name ?? 'Funder not in directory'}</small>
                    </span>
                    <span className={`window-status ${opportunity.status.toLowerCase()}`}>
                      {opportunity.status}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </section>

        <section className="card opportunity-details-panel">
          {!selectedOpportunity ? (
            <div className="empty-state">
              <span className="placeholder-icon">
                <Icon name="opportunity" size={24} />
              </span>
              <strong>Select an opportunity</strong>
              <p>Choose an entry to review its funding and eligibility details.</p>
            </div>
          ) : (
            <>
              <div className="opportunity-details-heading">
                <div>
                  <span className="eyebrow">{selectedOpportunity.instrument}</span>
                  <h2>{selectedOpportunity.title}</h2>
                  <p>{selectedFunder?.name ?? 'Funder no longer in directory'}</p>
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
              <div className="opportunity-facts">
                <div>
                  <span>Status</span>
                  <strong className={`window-status ${selectedOpportunity.status.toLowerCase()}`}>
                    {selectedOpportunity.status}
                  </strong>
                </div>
                <div>
                  <span>Funding range</span>
                  <strong>
                    {formatCurrency(selectedOpportunity.minimumFunding)} –{' '}
                    {formatCurrency(selectedOpportunity.maximumFunding)}
                  </strong>
                </div>
                <div>
                  <span>Application period</span>
                  <strong>
                    {formatDate(selectedOpportunity.openingDate)} –{' '}
                    {selectedOpportunity.status === 'Rolling'
                      ? 'Rolling'
                      : formatDate(selectedOpportunity.closingDate)}
                  </strong>
                </div>
                <div>
                  <span>Linked product</span>
                  <strong>{selectedProduct?.name ?? 'Not specified'}</strong>
                </div>
                <div>
                  <span>Geographic coverage</span>
                  <strong>{selectedOpportunity.geographicCoverage || 'Not specified'}</strong>
                </div>
                <div>
                  <span>Last verified</span>
                  <strong>{formatDate(selectedOpportunity.lastVerified)}</strong>
                </div>
              </div>
              <div className="opportunity-detail-text">
                <div>
                  <span>Summary</span>
                  <p>{selectedOpportunity.description || 'No summary recorded.'}</p>
                </div>
                <div>
                  <span>Eligibility criteria</span>
                  <p>{selectedOpportunity.eligibility || 'No eligibility criteria recorded.'}</p>
                </div>
                <div className="requirements-block">
                  <span>
                    Requirements ({selectedOpportunity.requirements?.length ?? 0})
                  </span>
                  <RequirementsList requirements={selectedOpportunity.requirements} />
                </div>
                <div>
                  <span>Sectors</span>
                  <p>{selectedOpportunity.sectors || 'Not specified'}</p>
                </div>
                <div>
                  <span>Source</span>
                  <p>{selectedOpportunity.source || 'Not recorded'}</p>
                </div>
                <div>
                  <span>Notes</span>
                  <p>{selectedOpportunity.notes || 'No notes recorded.'}</p>
                </div>
              </div>
              <p className="demo-notice opportunity-disclaimer">
                Demo tracking only. Confirm current availability and eligibility
                directly with the funder; this record is not an eligibility
                decision or guarantee of funding.
              </p>
            </>
          )}
        </section>
      </div>

      {formMode.type !== 'closed' && (
        <OpportunityForm
          opportunity={formMode.type === 'edit' ? formMode.opportunity : undefined}
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submitForm}
        />
      )}
    </>
  )
}
