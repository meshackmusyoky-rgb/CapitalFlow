import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useClients } from '../../context/useClients'
import { useDemoSession } from '../../context/useDemoSession'
import { useFunders } from '../../context/useFunders'
import { useNewBusiness } from '../../context/useNewBusiness'
import { useProposals } from '../../context/useProposals'
import type {
  ConsultancyProposal,
  ConsultancyProposalDraft,
  Proposal,
  ProposalDraft,
  ProposalStatus,
} from '../../types/models'
import { readProposalAttachment } from '../../utils/proposalFiles'
import { Icon } from '../Icon'
import { ProposalForm } from './ProposalForm'
import { ProposalImportForm } from './ProposalImportForm'

type StudioTab = 'consultancy' | 'funding' | 'import'
type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; proposal: ConsultancyProposal }

const statuses: ProposalStatus[] = [
  'Draft',
  'Sent',
  'Accepted',
  'Declined',
  'Expired',
]

function toDraft(proposal: Proposal): ProposalDraft {
  const shared = {
    title: proposal.title,
    status: proposal.status,
    proposalDate: proposal.proposalDate,
    validUntil: proposal.validUntil,
  }
  if (proposal.proposalType === 'consultancy') {
    return {
      ...shared,
      proposalType: 'consultancy',
      newBusinessOpportunityId: proposal.newBusinessOpportunityId,
      executiveSummary: proposal.executiveSummary,
      scopeOfWork: proposal.scopeOfWork,
      deliverables: proposal.deliverables,
      timeline: proposal.timeline,
      professionalFees: proposal.professionalFees,
      paymentTerms: proposal.paymentTerms,
      notes: proposal.notes,
    }
  }
  return {
    ...shared,
    proposalType: 'funding',
    clientId: proposal.clientId,
    funderId: proposal.funderId,
    fundingAmount: proposal.fundingAmount,
    fundingPurpose: proposal.fundingPurpose,
  }
}

function formatCurrency(value: number) {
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

function downloadConsultancyDraft(
  proposal: ConsultancyProposal,
  businessName: string,
) {
  const document = [
    proposal.title,
    `Proposal reference: ${proposal.proposalNumber}`,
    `Prepared for: ${businessName}`,
    `Date: ${formatDate(proposal.proposalDate)}`,
    `Valid until: ${formatDate(proposal.validUntil)}`,
    '',
    'EXECUTIVE SUMMARY',
    proposal.executiveSummary || 'Not provided',
    '',
    'SCOPE OF WORK',
    proposal.scopeOfWork,
    '',
    'DELIVERABLES',
    proposal.deliverables,
    '',
    'ESTIMATED TIMELINE',
    proposal.timeline,
    '',
    'PROFESSIONAL FEES',
    formatCurrency(proposal.professionalFees),
    '',
    'PAYMENT TERMS',
    proposal.paymentTerms,
  ].join('\n')
  const blob = new Blob([document], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = window.document.createElement('a')
  anchor.href = url
  anchor.download = `${proposal.proposalNumber}-proposal.txt`
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function downloadUploadedFile(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = window.document.createElement('a')
  anchor.href = url
  anchor.download = fileName.replace(/[^\w.-]+/g, '_')
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ProposalStudio() {
  const { activeOrganization } = useDemoSession()
  const { clients } = useClients()
  const { funders } = useFunders()
  const { opportunities } = useNewBusiness()
  const { proposals, createProposal, updateProposal, deleteProposal } =
    useProposals()
  const [activeTab, setActiveTab] = useState<StudioTab>('consultancy')
  const [importType, setImportType] =
    useState<'consultancy' | 'funding'>('consultancy')
  const [importReturnTab, setImportReturnTab] =
    useState<'consultancy' | 'funding'>('consultancy')
  const [query, setQuery] = useSeededQuery()
  const [statusFilter, setStatusFilter] = useState<'All' | ProposalStatus>('All')
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [selectedId, setSelectedId] = useState<string | undefined>(
    proposals[0]?.id,
  )
  const [pageError, setPageError] = useState('')

  const sectionProposals = useMemo(
    () =>
      proposals.filter((proposal) =>
        activeTab === 'consultancy'
          ? proposal.proposalType === 'consultancy'
          : proposal.proposalType === 'funding',
      ),
    [activeTab, proposals],
  )
  const visibleProposals = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return sectionProposals.filter((proposal) => {
      const businessName =
        proposal.proposalType === 'consultancy'
          ? opportunities.find(
              (item) => item.id === proposal.newBusinessOpportunityId,
            )?.businessName ?? ''
          : clients.find((item) => item.id === proposal.clientId)?.name ?? ''
      const institutionName =
        proposal.proposalType === 'funding'
          ? funders.find((item) => item.id === proposal.funderId)?.name ?? ''
          : ''
      const matchesStatus =
        statusFilter === 'All' || proposal.status === statusFilter
      const matchesQuery =
        !normalized ||
        [
          proposal.proposalNumber,
          proposal.title,
          proposal.status,
          businessName,
          institutionName,
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesStatus && matchesQuery
    })
  }, [
    clients,
    funders,
    opportunities,
    query,
    sectionProposals,
    statusFilter,
  ])
  const selectedProposal = visibleProposals.find(
    (proposal) => proposal.id === selectedId,
  ) ?? visibleProposals[0]
  const selectedBusiness =
    selectedProposal?.proposalType === 'consultancy'
      ? opportunities.find(
          (item) => item.id === selectedProposal.newBusinessOpportunityId,
        )
      : undefined
  const selectedClient =
    selectedProposal?.proposalType === 'funding'
      ? clients.find((item) => item.id === selectedProposal.clientId)
      : undefined
  const selectedFunder =
    selectedProposal?.proposalType === 'funding'
      ? funders.find((item) => item.id === selectedProposal.funderId)
      : undefined
  const eligibleClients = clients.filter(
    (client) => client.status !== 'Lead' && client.status !== 'Inactive',
  )

  const submitConsultancyProposal = async (
    draft: ConsultancyProposalDraft,
  ) => {
    setPageError('')
    if (formMode.type === 'edit') {
      updateProposal(formMode.proposal.id, draft)
    } else {
      const created = await createProposal(draft)
      setSelectedId(created.id)
    }
    setFormMode({ type: 'closed' })
  }

  const importProposal = async (draft: ProposalDraft, file: File) => {
    setPageError('')
    const created = await createProposal(draft, file)
    setSelectedId(created.id)
    setQuery('')
    setStatusFilter('All')
    setActiveTab(draft.proposalType)
  }

  const switchTab = (tab: StudioTab) => {
    if (tab === 'import' && activeTab !== 'import') {
      setImportReturnTab(activeTab)
    }
    setPageError('')
    setQuery('')
    setStatusFilter('All')
    setActiveTab(tab)
  }

  const removeSelected = async () => {
    if (
      selectedProposal &&
      window.confirm(
        `Delete ${selectedProposal.proposalNumber}? This cannot be undone.`,
      )
    ) {
      setPageError('')
      try {
        await deleteProposal(selectedProposal.id)
        setSelectedId(undefined)
      } catch (error) {
        setPageError(
          error instanceof Error ? error.message : 'Could not delete the proposal.',
        )
      }
    }
  }

  const changeStatus = (status: ProposalStatus) => {
    if (selectedProposal) {
      setPageError('')
      try {
        updateProposal(selectedProposal.id, {
          ...toDraft(selectedProposal),
          status,
        })
      } catch (error) {
        setPageError(
          error instanceof Error ? error.message : 'Could not update the proposal.',
        )
      }
    }
  }

  const downloadAttachment = async (proposal: Proposal) => {
    if (!proposal.attachment) return
    setPageError('')
    try {
      const stored = await readProposalAttachment(
        proposal.attachment.id,
        activeOrganization.id,
      )
      if (!stored) {
        throw new Error(
          'This PDF is not available in this browser. Import it again to restore the attachment.',
        )
      }
      downloadUploadedFile(
        new Blob([stored.data], { type: stored.fileType }),
        stored.fileName,
      )
    } catch (error) {
      setPageError(
        error instanceof Error ? error.message : 'Could not retrieve the proposal PDF.',
      )
    }
  }

  const showImportTab = (proposalType: 'consultancy' | 'funding') => {
    setImportReturnTab(activeTab === 'funding' ? 'funding' : 'consultancy')
    setImportType(proposalType)
    setActiveTab('import')
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">PROPOSAL MANAGEMENT</span>
          <h1>Proposal Bank</h1>
          <p>
            Manage consultancy engagements and client funding submissions in
            separate proposal pipelines.
          </p>
        </div>
        {activeTab === 'consultancy' && (
          <div className="proposal-heading-actions">
            <button
              className="secondary-button"
              onClick={() => showImportTab('consultancy')}
            >
              Import PDF
            </button>
            <button
              className="primary-button"
              onClick={() => setFormMode({ type: 'create' })}
              disabled={opportunities.length === 0}
            >
              <Icon name="plus" size={18} /> Create proposal
            </button>
          </div>
        )}
        {activeTab === 'funding' && (
          <button
            className="primary-button"
            onClick={() => showImportTab('funding')}
            disabled={eligibleClients.length === 0 || funders.length === 0}
          >
            <Icon name="plus" size={18} /> Import funding proposal
          </button>
        )}
      </div>

      <div className="proposal-tabs" role="tablist" aria-label="Proposal sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'consultancy'}
          className={activeTab === 'consultancy' ? 'active' : ''}
          onClick={() => switchTab('consultancy')}
        >
          Consultancy proposals
          <span>{proposals.filter((item) => item.proposalType === 'consultancy').length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'funding'}
          className={activeTab === 'funding' ? 'active' : ''}
          onClick={() => switchTab('funding')}
        >
          Client funding proposals
          <span>{proposals.filter((item) => item.proposalType === 'funding').length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'import'}
          className={activeTab === 'import' ? 'active' : ''}
          onClick={() => switchTab('import')}
        >
          Import proposal PDF
        </button>
      </div>

      {pageError && (
        <p className="proposal-import-error" role="alert">
          {pageError}
        </p>
      )}

      {activeTab === 'import' ? (
        <ProposalImportForm
          clients={eligibleClients}
          opportunities={opportunities}
          funders={funders}
          initialProposalType={importType}
          onSubmit={importProposal}
          onCancel={() => switchTab(importReturnTab)}
        />
      ) : (
        <>
          <section
            className="client-summary assessment-summary proposal-summary"
            aria-label="Proposal summary"
          >
            <div>
              <span>
                {activeTab === 'consultancy'
                  ? 'Consultancy proposals'
                  : 'Funding proposals'}
              </span>
              <strong>{sectionProposals.length}</strong>
            </div>
            <div>
              <span>Awaiting response</span>
              <strong>
                {sectionProposals.filter((item) => item.status === 'Sent').length}
              </strong>
            </div>
            <div>
              <span>Accepted</span>
              <strong>
                {sectionProposals.filter((item) => item.status === 'Accepted').length}
              </strong>
            </div>
          </section>

          <div className="opportunity-layout proposal-layout">
            <section className="card opportunity-list-panel proposal-list-panel">
              <div className="client-toolbar opportunity-toolbar">
                <div className="client-search">
                  <Icon name="search" size={18} />
                  <input
                    aria-label="Search proposals"
                    placeholder={
                      activeTab === 'consultancy'
                        ? 'Search title, reference or prospect...'
                        : 'Search title, reference, client or institution...'
                    }
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
                <label>
                  <span className="sr-only">Proposal status filter</span>
                  <select
                    aria-label="Proposal status filter"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(
                        event.target.value as 'All' | ProposalStatus,
                      )
                    }
                  >
                    <option value="All">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="opportunity-list">
                {visibleProposals.length === 0 ? (
                  <div className="empty-state">
                    <span className="placeholder-icon">
                      <Icon name="proposal" size={24} />
                    </span>
                    <strong>
                      {activeTab === 'consultancy'
                        ? 'No consultancy proposals found'
                        : 'No client funding proposals found'}
                    </strong>
                    <p>
                      {activeTab === 'consultancy'
                        ? 'Create a proposal or import a finished PDF for a prospect.'
                        : 'Import a finished PDF to track a client funding request.'}
                    </p>
                  </div>
                ) : (
                  visibleProposals.map((proposal) => {
                    const recipient =
                      proposal.proposalType === 'consultancy'
                        ? opportunities.find(
                            (item) =>
                              item.id === proposal.newBusinessOpportunityId,
                          )?.businessName ?? 'Prospect not in pipeline'
                        : `${clients.find((item) => item.id === proposal.clientId)?.name ?? 'Client not in register'} → ${funders.find((item) => item.id === proposal.funderId)?.name ?? 'Institution not in directory'}`
                    return (
                      <button
                        type="button"
                        key={proposal.id}
                        className={`opportunity-list-item ${selectedProposal?.id === proposal.id ? 'selected' : ''}`}
                        onClick={() => setSelectedId(proposal.id)}
                      >
                        <span className="opportunity-list-icon proposal-list-icon">
                          <Icon
                            name={
                              proposal.proposalType === 'consultancy'
                                ? 'proposal'
                                : 'building'
                            }
                            size={17}
                          />
                        </span>
                        <span className="opportunity-list-copy">
                          <strong>{proposal.title}</strong>
                          <small>
                            {proposal.proposalNumber} · {recipient}
                          </small>
                        </span>
                        <span
                          className={`proposal-status ${proposal.status.toLowerCase()}`}
                        >
                          {proposal.status}
                        </span>
                      </button>
                    )
                  })
                )}
              </div>
            </section>

            <section className="card opportunity-details-panel proposal-details-panel">
              {!selectedProposal ? (
                <div className="empty-state">
                  <span className="placeholder-icon">
                    <Icon name="proposal" size={24} />
                  </span>
                  <strong>Select a proposal</strong>
                  <p>Choose an entry to review its recipient and proposal details.</p>
                </div>
              ) : (
                <>
                  <div className="opportunity-details-heading">
                    <div>
                      <span className="eyebrow">{selectedProposal.proposalNumber}</span>
                      <h2>{selectedProposal.title}</h2>
                      <p>
                        {selectedProposal.proposalType === 'consultancy'
                          ? `Prepared for ${selectedBusiness?.businessName ?? 'Prospect not in pipeline'}`
                          : `${selectedClient?.name ?? 'Client not in register'} → ${selectedFunder?.name ?? 'Institution not in directory'}`}
                      </p>
                    </div>
                    <div className="funder-actions proposal-detail-actions">
                      {selectedProposal.attachment && (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => void downloadAttachment(selectedProposal)}
                        >
                          Download PDF
                        </button>
                      )}
                      {selectedProposal.proposalType === 'consultancy' && (
                        <>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() =>
                              downloadConsultancyDraft(
                                selectedProposal,
                                selectedBusiness?.businessName ??
                                  'Prospective client',
                              )
                            }
                          >
                            Download draft
                          </button>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => window.print()}
                          >
                            Print
                          </button>
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() =>
                              setFormMode({
                                type: 'edit',
                                proposal: selectedProposal,
                              })
                            }
                          >
                            Edit
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => void removeSelected()}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="opportunity-facts proposal-facts">
                    <div>
                      <span>Status</span>
                      <select
                        aria-label="Update proposal status"
                        value={selectedProposal.status}
                        onChange={(event) =>
                          changeStatus(event.target.value as ProposalStatus)
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span>Proposal date</span>
                      <strong>{formatDate(selectedProposal.proposalDate)}</strong>
                    </div>
                    <div>
                      <span>Valid until</span>
                      <strong>{formatDate(selectedProposal.validUntil)}</strong>
                    </div>
                    {selectedProposal.proposalType === 'consultancy' ? (
                      <>
                        <div>
                          <span>Prospective contact</span>
                          <strong>
                            {selectedBusiness?.contactName ?? 'Not available'}
                          </strong>
                        </div>
                        <div>
                          <span>Professional fees</span>
                          <strong>
                            {formatCurrency(selectedProposal.professionalFees)}
                          </strong>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span>Financial institution</span>
                          <strong>{selectedFunder?.name ?? 'Not in directory'}</strong>
                        </div>
                        <div>
                          <span>Funding amount requested</span>
                          <strong>
                            {formatCurrency(selectedProposal.fundingAmount)}
                          </strong>
                        </div>
                      </>
                    )}
                    {selectedProposal.attachment && (
                      <div>
                        <span>Uploaded document</span>
                        <strong>{selectedProposal.attachment.fileName}</strong>
                      </div>
                    )}
                  </div>

                  {selectedProposal.proposalType === 'consultancy' ? (
                    <article className="proposal-print-document">
                      <header className="proposal-document-header">
                        <div>
                          <span className="eyebrow">
                            {selectedProposal.attachment
                              ? 'IMPORTED CONSULTANCY PROPOSAL'
                              : 'CONSULTANCY PROPOSAL'}
                          </span>
                          <h2>{selectedProposal.title}</h2>
                        </div>
                        <div className="proposal-document-reference">
                          <strong>{selectedProposal.proposalNumber}</strong>
                          <span>{selectedProposal.status}</span>
                        </div>
                      </header>
                      <div className="proposal-prepared-for">
                        <div>
                          <span>Prepared for</span>
                          <strong>
                            {selectedBusiness?.businessName ?? 'Prospective client'}
                          </strong>
                          {selectedBusiness && (
                            <small>
                              {selectedBusiness.contactName}
                              {selectedBusiness.email
                                ? ` · ${selectedBusiness.email}`
                                : ''}
                            </small>
                          )}
                        </div>
                        <div>
                          <span>Proposal date</span>
                          <strong>{formatDate(selectedProposal.proposalDate)}</strong>
                          <small>
                            Valid until {formatDate(selectedProposal.validUntil)}
                          </small>
                        </div>
                      </div>
                      {selectedProposal.attachment ? (
                        <div className="proposal-uploaded-document">
                          <span className="placeholder-icon">
                            <Icon name="document" size={22} />
                          </span>
                          <div>
                            <strong>{selectedProposal.attachment.fileName}</strong>
                            <p>
                              Manually prepared PDF. Its contents are kept as
                              submitted and are not extracted into the editor.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          {selectedProposal.executiveSummary && (
                            <section className="proposal-document-section">
                              <h3>Executive summary</h3>
                              <p>{selectedProposal.executiveSummary}</p>
                            </section>
                          )}
                          <section className="proposal-document-section">
                            <h3>Scope of work</h3>
                            <p>{selectedProposal.scopeOfWork}</p>
                          </section>
                          <section className="proposal-document-section">
                            <h3>Deliverables</h3>
                            <p>{selectedProposal.deliverables}</p>
                          </section>
                          <div className="proposal-document-commercials">
                            <section className="proposal-document-section">
                              <h3>Estimated timeline</h3>
                              <p>{selectedProposal.timeline}</p>
                            </section>
                            <section className="proposal-document-section">
                              <h3>Professional fees</h3>
                              <p className="proposal-fee">
                                {formatCurrency(selectedProposal.professionalFees)}
                              </p>
                            </section>
                          </div>
                          <section className="proposal-document-section">
                            <h3>Payment terms</h3>
                            <p>{selectedProposal.paymentTerms}</p>
                          </section>
                        </>
                      )}
                      {selectedProposal.notes && (
                        <p className="proposal-document-note">
                          {selectedProposal.notes}
                        </p>
                      )}
                      {!selectedProposal.attachment && (
                        <footer className="proposal-document-footer">
                          Prepared for discussion. Services commence only after
                          both parties agree to the scope and engagement terms.
                        </footer>
                      )}
                    </article>
                  ) : (
                    <div className="proposal-funding-summary">
                      <div>
                        <span>Client funding request</span>
                        <strong>{selectedClient?.name ?? 'Client not in register'}</strong>
                        <p>
                          {selectedProposal.fundingPurpose ||
                            'No funding purpose recorded.'}
                        </p>
                      </div>
                      <div>
                        <span>Proposal recipient</span>
                        <strong>
                          {selectedFunder?.name ?? 'Institution not in directory'}
                        </strong>
                        <p>
                          This uploaded PDF is the original proposal prepared for
                          the selected financial institution.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}

      {formMode.type !== 'closed' && (
        <ProposalForm
          proposal={formMode.type === 'edit' ? formMode.proposal : undefined}
          opportunities={opportunities}
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submitConsultancyProposal}
        />
      )}
    </>
  )
}
