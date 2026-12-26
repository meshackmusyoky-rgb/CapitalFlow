import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type {
  Client,
  NewBusinessOpportunity,
  ProposalDraft,
  ProposalStatus,
} from '../../types/models'
import type { Funder } from '../../types/models'

type ProposalImportFormProps = {
  clients: Client[]
  opportunities: NewBusinessOpportunity[]
  funders: Funder[]
  initialProposalType: ImportedProposalType
  onSubmit: (draft: ProposalDraft, file: File) => Promise<void>
  onCancel: () => void
}

type ImportedProposalType = 'consultancy' | 'funding'

const statuses: ProposalStatus[] = [
  'Draft',
  'Sent',
  'Accepted',
  'Declined',
  'Expired',
]

export function ProposalImportForm({
  clients,
  opportunities,
  funders,
  initialProposalType,
  onSubmit,
  onCancel,
}: ProposalImportFormProps) {
  const [proposalType, setProposalType] =
    useState<ImportedProposalType>(initialProposalType)
  const [title, setTitle] = useState('')
  const [businessOpportunityId, setBusinessOpportunityId] = useState(
    opportunities[0]?.id ?? '',
  )
  const [clientId, setClientId] = useState(clients[0]?.id ?? '')
  const [funderId, setFunderId] = useState(funders[0]?.id ?? '')
  const [status, setStatus] = useState<ProposalStatus>('Draft')
  const [proposalDate, setProposalDate] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [fundingAmount, setFundingAmount] = useState(0)
  const [fundingPurpose, setFundingPurpose] = useState('')
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const eligibleClients = clients.filter(
    (client) => client.status !== 'Lead' && client.status !== 'Inactive',
  )
  const canImport =
    proposalType === 'consultancy'
      ? opportunities.length > 0
      : eligibleClients.length > 0 && funders.length > 0

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!file) {
      setError('Choose a PDF proposal to upload.')
      return
    }
    if (
      !file.name.toLowerCase().endsWith('.pdf') ||
      (file.type && file.type !== 'application/pdf')
    ) {
      setError('Only PDF proposal files are supported.')
      return
    }

    let signature: string
    try {
      signature = new TextDecoder().decode(
        await file.slice(0, 5).arrayBuffer(),
      )
    } catch (fileError) {
      setError(
        fileError instanceof Error
          ? `Could not read the selected PDF: ${fileError.message}`
          : 'Could not read the selected PDF.',
      )
      return
    }
    if (signature !== '%PDF-') {
      setError('This file does not appear to be a valid PDF.')
      return
    }

    const shared = {
      title,
      status,
      proposalDate,
      validUntil,
    }
    const draft: ProposalDraft =
      proposalType === 'consultancy'
        ? {
            ...shared,
            proposalType,
            newBusinessOpportunityId: businessOpportunityId,
            executiveSummary: '',
            scopeOfWork: '',
            deliverables: '',
            timeline: '',
            professionalFees: 0,
            paymentTerms: '',
            notes: '',
          }
        : {
            ...shared,
            proposalType,
            clientId,
            funderId,
            fundingAmount,
            fundingPurpose,
          }

    setSaving(true)
    try {
      await onSubmit(draft, file)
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
    <section className="card proposal-import-panel">
      <div className="proposal-import-heading">
        <div>
          <span className="eyebrow">IMPORT MANUALLY PREPARED DOCUMENT</span>
          <h2>Upload a proposal PDF</h2>
          <p>
            Add the tracking details and attach your finished proposal. The PDF
            stays in this browser; its contents are not extracted or changed.
          </p>
        </div>
      </div>

      <form className="proposal-import-form" onSubmit={submit}>
        <div className="form-section">
          <h3>Proposal category and recipient</h3>
          <div className="form-grid">
            <label>
              <span>Proposal section *</span>
              <select
                aria-label="Proposal section"
                value={proposalType}
                onChange={(event) =>
                  setProposalType(event.target.value as ImportedProposalType)
                }
              >
                <option value="consultancy">Consultancy services for a prospect</option>
                <option value="funding">Funding request for an onboarded client</option>
              </select>
            </label>
            <label>
              <span>Proposal title *</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </label>
            {proposalType === 'consultancy' ? (
              <label className="form-grid-full">
                <span>Prospective business *</span>
                <select
                  aria-label="Prospective business"
                  value={businessOpportunityId}
                  onChange={(event) =>
                    setBusinessOpportunityId(event.target.value)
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
            ) : (
              <>
                <label>
                  <span>Onboarded client *</span>
                  <select
                    aria-label="Onboarded client"
                    value={clientId}
                    onChange={(event) => setClientId(event.target.value)}
                    required
                  >
                    {eligibleClients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Financial institution *</span>
                  <select
                    aria-label="Financial institution"
                    value={funderId}
                    onChange={(event) => setFunderId(event.target.value)}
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
                  <span>Funding amount requested (KES) *</span>
                  <input
                    type="number"
                    min="1"
                    value={fundingAmount || ''}
                    onChange={(event) =>
                      setFundingAmount(Number(event.target.value))
                    }
                    required
                  />
                </label>
                <label>
                  <span>Funding purpose *</span>
                  <input
                    value={fundingPurpose}
                    onChange={(event) => setFundingPurpose(event.target.value)}
                    required
                  />
                </label>
              </>
            )}
          </div>
          {!canImport && (
            <p className="proposal-prerequisite">
              {proposalType === 'consultancy' ? (
                <>
                  Add a prospect in <Link to="/new-business">New Business Opportunities</Link>{' '}
                  before importing a consultancy proposal.
                </>
              ) : (
                <>
                  Add an onboarded client in <Link to="/clients">Client Management</Link> and a
                  financial institution in <Link to="/funders">Funders Directory</Link> before
                  importing a funding proposal.
                </>
              )}
            </p>
          )}
        </div>

        <div className="form-section">
          <h3>Tracking details</h3>
          <div className="form-grid">
            <label>
              <span>Status</span>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as ProposalStatus)
                }
              >
                {statuses.map((proposalStatus) => (
                  <option key={proposalStatus}>{proposalStatus}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Proposal date *</span>
              <input
                type="date"
                value={proposalDate}
                onChange={(event) => setProposalDate(event.target.value)}
                required
              />
            </label>
            <label>
              <span>Valid until *</span>
              <input
                type="date"
                value={validUntil}
                onChange={(event) => setValidUntil(event.target.value)}
                required
              />
            </label>
          </div>
        </div>

        <div className="form-section">
          <h3>Proposal document</h3>
          <label className="proposal-file-field">
            <span>Finished proposal PDF *</span>
            <input
              aria-label="Finished proposal PDF"
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) => setFile(event.target.files?.[0])}
            />
            <small>
              PDF only. The document remains in this browser and is not sent to
              a server.
            </small>
          </label>
        </div>

        {error && (
          <p className="proposal-import-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions proposal-import-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={saving || !canImport}
          >
            {saving ? 'Saving PDF...' : 'Import proposal'}
          </button>
        </div>
      </form>
    </section>
  )
}
