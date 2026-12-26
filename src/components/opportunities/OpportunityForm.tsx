import { FormTabs, RequirementsEditor } from '../RequirementsEditor'
import { useState, type FormEvent } from 'react'
import { useFunders } from '../../context/useFunders'
import type {
  FinancingInstrument,
  FundingOpportunity,
  FundingOpportunityDraft,
  OpportunityStatus,
} from '../../types/models'
import { Icon } from '../Icon'

type Props = {
  opportunity?: FundingOpportunity
  onCancel: () => void
  onSubmit: (draft: FundingOpportunityDraft) => void
}

export function OpportunityForm({ opportunity, onCancel, onSubmit }: Props) {
  const { funders, products } = useFunders()
  const initialFunderId = opportunity?.funderId ?? funders[0]?.id ?? ''
  const [draft, setDraft] = useState<FundingOpportunityDraft>(
    opportunity
      ? {
          funderId: opportunity.funderId,
          productId: opportunity.productId,
          title: opportunity.title,
          description: opportunity.description,
          eligibility: opportunity.eligibility,
          minimumFunding: opportunity.minimumFunding,
          maximumFunding: opportunity.maximumFunding,
          instrument: opportunity.instrument,
          sectors: opportunity.sectors,
          geographicCoverage: opportunity.geographicCoverage,
          openingDate: opportunity.openingDate,
          closingDate: opportunity.closingDate,
          status: opportunity.status,
          source: opportunity.source,
          lastVerified: opportunity.lastVerified,
          notes: opportunity.notes,
          requirements: opportunity.requirements ?? [],
        }
      : {
          funderId: initialFunderId,
          productId: '',
          title: '',
          description: '',
          eligibility: '',
          minimumFunding: 0,
          maximumFunding: 0,
          instrument: funders[0]?.financingInstruments[0] ?? 'Debt',
          sectors: '',
          geographicCoverage: '',
          openingDate: '',
          closingDate: '',
          status: 'Open',
          source: '',
          lastVerified: '',
          notes: '',
          requirements: [],
        },
  )
  const [tab, setTab] = useState<'details' | 'requirements'>('details')
  const [amountError, setAmountError] = useState('')
  const availableProducts = products.filter(
    (product) => product.funderId === draft.funderId,
  )

  const update = <K extends keyof FundingOpportunityDraft>(
    field: K,
    value: FundingOpportunityDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (
      draft.maximumFunding > 0 &&
      draft.minimumFunding > draft.maximumFunding
    ) {
      setAmountError('Minimum funding cannot exceed maximum funding.')
      return
    }
    if (
      draft.openingDate &&
      draft.closingDate &&
      draft.openingDate > draft.closingDate
    ) {
      setAmountError('Closing date cannot be earlier than opening date.')
      return
    }
    setAmountError('')
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card opportunity-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="opportunity-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">FUNDING OPPORTUNITY</span>
            <h2 id="opportunity-form-title">
              {opportunity ? 'Edit opportunity' : 'Add opportunity'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close opportunity form"
          >
            <Icon name="close" />
          </button>
        </div>
        {funders.length === 0 ? (
          <div className="empty-state">
            <strong>Register a funder first</strong>
            <p>Funding opportunities must be linked to a funder in your directory.</p>
            <button type="button" className="secondary-button" onClick={onCancel}>
              Close
            </button>
          </div>
        ) : (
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
            <div className="form-section">
              <h3>Opportunity details</h3>
              <div className="form-grid">
                <label className="form-grid-full">
                  <span>Opportunity name *</span>
                  <input
                    value={draft.title}
                    onChange={(event) => update('title', event.target.value)}
                    required
                  />
                </label>
                <label>
                  <span>Funder *</span>
                  <select
                    value={draft.funderId}
                    onChange={(event) => {
                      const nextFunder = funders.find(
                        (funder) => funder.id === event.target.value,
                      )
                      if (nextFunder) {
                        setDraft((current) => ({
                          ...current,
                          funderId: nextFunder.id,
                          productId: '',
                          instrument:
                            nextFunder.financingInstruments[0] ?? 'Debt',
                        }))
                      }
                    }}
                    required
                  >
                    {funders.map((funder) => (
                      <option key={funder.id} value={funder.id}>
                        {funder.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Linked product</span>
                  <select
                    value={draft.productId}
                    onChange={(event) => update('productId', event.target.value)}
                  >
                    <option value="">No specific product</option>
                    {availableProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="form-grid-full">
                  <span>Summary</span>
                  <textarea
                    rows={2}
                    value={draft.description}
                    onChange={(event) => update('description', event.target.value)}
                  />
                </label>
                <label className="form-grid-full">
                  <span>Eligibility criteria</span>
                  <textarea
                    rows={3}
                    value={draft.eligibility}
                    onChange={(event) => update('eligibility', event.target.value)}
                  />
                </label>
              </div>
            </div>

            <div className="form-section">
              <h3>Funding and availability</h3>
              <div className="form-grid">
                <label>
                  <span>Instrument *</span>
                  <select
                    value={draft.instrument}
                    onChange={(event) =>
                      update('instrument', event.target.value as FinancingInstrument)
                    }
                  >
                    <option>Debt</option>
                    <option>Equity</option>
                    <option>Grant</option>
                  </select>
                </label>
                <label>
                  <span>Status *</span>
                  <select
                    value={draft.status}
                    onChange={(event) =>
                      update('status', event.target.value as OpportunityStatus)
                    }
                  >
                    <option>Open</option>
                    <option>Rolling</option>
                    <option>Closed</option>
                  </select>
                </label>
                <label>
                  <span>Minimum funding (KES)</span>
                  <input
                    type="number"
                    min="0"
                    value={draft.minimumFunding}
                    onChange={(event) =>
                      update('minimumFunding', Number(event.target.value))
                    }
                  />
                </label>
                <label>
                  <span>Maximum funding (KES)</span>
                  <input
                    type="number"
                    min="0"
                    value={draft.maximumFunding}
                    onChange={(event) =>
                      update('maximumFunding', Number(event.target.value))
                    }
                  />
                </label>
                <label>
                  <span>Opening date</span>
                  <input
                    type="date"
                    value={draft.openingDate}
                    onChange={(event) => update('openingDate', event.target.value)}
                  />
                </label>
                <label>
                  <span>Closing date</span>
                  <input
                    type="date"
                    value={draft.closingDate}
                    onChange={(event) => update('closingDate', event.target.value)}
                  />
                </label>
                <label>
                  <span>Sectors</span>
                  <input
                    value={draft.sectors}
                    onChange={(event) => update('sectors', event.target.value)}
                  />
                </label>
                <label>
                  <span>Geographic coverage</span>
                  <input
                    value={draft.geographicCoverage}
                    onChange={(event) =>
                      update('geographicCoverage', event.target.value)
                    }
                  />
                </label>
              </div>
            </div>

            <div className="form-section">
              <h3>Source and verification</h3>
              <div className="form-grid">
                <label>
                  <span>Source</span>
                  <input
                    value={draft.source}
                    onChange={(event) => update('source', event.target.value)}
                    placeholder="Website, brochure or contact"
                  />
                </label>
                <label>
                  <span>Last verified</span>
                  <input
                    type="date"
                    value={draft.lastVerified}
                    onChange={(event) =>
                      update('lastVerified', event.target.value)
                    }
                  />
                </label>
                <label className="form-grid-full">
                  <span>Notes</span>
                  <textarea
                    rows={2}
                    value={draft.notes}
                    onChange={(event) => update('notes', event.target.value)}
                  />
                </label>
              </div>
            </div>

            {amountError && (
              <div className="weight-warning" role="alert">
                {amountError}
              </div>
            )}
            </div>
            <div hidden={tab !== 'requirements'} className="form-section">
              <RequirementsEditor
                subject="funding opportunity"
                requirements={draft.requirements ?? []}
                onChange={(requirements) =>
                  setDraft((current) => ({ ...current, requirements }))
                }
              />
            </div>
            <div className="demo-notice">
              Opportunity information is manually recorded demo data. Confirm
              availability and eligibility with the funder; this is not an
              eligibility decision or funding guarantee.
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                {opportunity ? 'Save opportunity' : 'Add opportunity'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
