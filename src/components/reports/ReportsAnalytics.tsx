import { DonutChart } from '../charts'
import { colorAt } from '../../utils/palette'
import { assessmentSummary } from '../../utils/insights'
import { useMemo, useState } from 'react'
import { useAssessments } from '../../context/useAssessments'
import { useClients } from '../../context/useClients'
import { useDocuments } from '../../context/useDocuments'
import { useEngagements } from '../../context/useEngagements'
import { useFundingPipeline } from '../../context/useFundingPipeline'
import { useProposals } from '../../context/useProposals'
import { Icon } from '../Icon'

type ReportView =
  | 'overview'
  | 'pipeline'
  | 'proposals'
  | 'readiness'
  | 'delivery'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

function countBy<T>(
  values: T[],
  getKey: (value: T) => string,
) {
  return values.reduce<Record<string, number>>((counts, value) => {
    const key = getKey(value)
    counts[key] = (counts[key] ?? 0) + 1
    return counts
  }, {})
}

function maxCount(counts: Record<string, number>) {
  return Math.max(1, ...Object.values(counts))
}

function AnalyticsBarList({
  counts,
  emptyText,
}: {
  counts: Record<string, number>
  emptyText: string
}) {
  const entries = Object.entries(counts)
  if (entries.length === 0) {
    return <p className="analytics-empty">{emptyText}</p>
  }
  return (
    <div className="analytics-bars">
      {entries.map(([label, value], index) => (
        <div className="analytics-bar-row" key={label}>
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
          <div className="analytics-bar-track">
            <span
              style={{
                width: `${(value / maxCount(counts)) * 100}%`,
                background: colorAt(index),
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function exportCsv(
  fileName: string,
  columns: string[],
  rows: Array<Array<string | number>>,
) {
  const escape = (value: string | number) =>
    `"${String(value).replaceAll('"', '""')}"`
  const csv = [
    columns.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n')
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  )
  const anchor = window.document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ReportsAnalytics() {
  const { clients } = useClients()
  const { assessments } = useAssessments()
  const { records } = useFundingPipeline()
  const { proposals } = useProposals()
  const { documents } = useDocuments()
  const { engagements, tasks } = useEngagements()
  const [view, setView] = useState<ReportView>('overview')

  const completedAssessments = assessments.filter(
    (assessment) => assessment.status === 'Completed',
  )
  const averageScore = assessmentSummary(assessments).averageScore
  const pipelineValue = records.reduce(
    (total, record) => total + record.fundingNeed,
    0,
  )
  const openTasks = tasks.filter(
    (task) => task.status !== 'Completed' && task.status !== 'Cancelled',
  ).length

  const pipelineCounts = useMemo(
    () => countBy(records, (record) => record.stage),
    [records],
  )
  const proposalCounts = useMemo(
    () => countBy(proposals, (proposal) => proposal.status),
    [proposals],
  )
  const sectorCounts = useMemo(
    () => countBy(clients, (client) => client.sector || 'Not specified'),
    [clients],
  )
  const readinessBands = useMemo(
    () =>
      countBy(completedAssessments, (assessment) =>
        assessment.fundabilityBand || 'Not set',
      ),
    [completedAssessments],
  )
  const documentStatusCounts = useMemo(
    () => countBy(documents, (document) => document.status),
    [documents],
  )

  const exportClients = () => {
    exportCsv(
      'capitalflow-clients.csv',
      ['Client reference', 'Client', 'Sector', 'Status', 'Funding need', 'Location'],
      clients.map((client) => [
        client.clientNumber,
        client.name,
        client.sector,
        client.status,
        client.fundingAmount,
        client.location,
      ]),
    )
  }

  const exportPipeline = () => {
    const clientById = new Map(clients.map((client) => [client.id, client]))
    exportCsv(
      'capitalflow-funding-pipeline.csv',
      ['Client reference', 'Client', 'Stage', 'Funding need', 'Fundability score', 'Next action', 'Next action date'],
      records.map((record) => {
        const client = clientById.get(record.clientId)
        return [
          client?.clientNumber ?? '',
          client?.name ?? '',
          record.stage,
          record.fundingNeed,
          record.fundabilityScore ?? '',
          record.nextAction,
          record.nextActionDate,
        ]
      }),
    )
  }

  const exportProposals = () => {
    exportCsv(
      'capitalflow-proposals.csv',
      ['Proposal reference', 'Title', 'Type', 'Status', 'Proposal date', 'Valid until'],
      proposals.map((proposal) => [
        proposal.proposalNumber,
        proposal.title,
        proposal.proposalType,
        proposal.status,
        proposal.proposalDate,
        proposal.validUntil,
      ]),
    )
  }

  const reportViews: Array<{ id: ReportView; label: string }> = [
    { id: 'overview', label: 'Executive overview' },
    { id: 'pipeline', label: 'Funding pipeline' },
    { id: 'proposals', label: 'Proposals' },
    { id: 'readiness', label: 'Fundability' },
    { id: 'delivery', label: 'Delivery & documents' },
  ]

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">WORKSPACE INSIGHTS</span>
          <h1>Reports & Analytics</h1>
          <p>Review live CapitalFlow records and export operational summaries.</p>
        </div>
        <div className="analytics-heading-actions">
          <button type="button" className="secondary-button" onClick={() => window.print()}>
            <Icon name="reports" size={16} /> Print
          </button>
          <button type="button" className="primary-button" onClick={exportClients}>
            <Icon name="arrow" size={16} /> Export clients
          </button>
        </div>
      </div>

      <div className="analytics-tabs" role="tablist" aria-label="Analytics reports">
        {reportViews.map((reportView) => (
          <button
            type="button"
            role="tab"
            aria-selected={view === reportView.id}
            className={view === reportView.id ? 'active' : ''}
            key={reportView.id}
            onClick={() => setView(reportView.id)}
          >
            {reportView.label}
          </button>
        ))}
      </div>

      {view === 'overview' && (
        <>
          <section className="analytics-metrics" aria-label="Executive summary">
            <article><span>Registered clients</span><strong>{clients.length}</strong><small>Active client register</small></article>
            <article><span>Pipeline funding need</span><strong>{formatCurrency(pipelineValue)}</strong><small>{records.length} client records</small></article>
            <article><span>Average fundability</span><strong>{averageScore}/100</strong><small>{completedAssessments.length} completed assessments</small></article>
            <article><span>Open tasks</span><strong>{openTasks}</strong><small>{engagements.length} engagements</small></article>
          </section>
          <div className="analytics-grid">
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Clients by sector</h2><p>Current client register</p></div></div>
              <DonutChart counts={sectorCounts} unit="clients" emptyText="No clients available." />
            </section>
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Funding pipeline</h2><p>Clients by current stage</p></div></div>
              <AnalyticsBarList counts={pipelineCounts} emptyText="No pipeline records available." />
            </section>
          </div>
        </>
      )}

      {view === 'pipeline' && (
        <>
          <section className="analytics-actions-row">
            <button type="button" className="secondary-button" onClick={exportPipeline}>
              Export pipeline CSV
            </button>
          </section>
          <div className="analytics-grid">
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Pipeline stage distribution</h2><p>Client-level funding journey</p></div></div>
              <AnalyticsBarList counts={pipelineCounts} emptyText="No pipeline records available." />
            </section>
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Pipeline value</h2><p>Funding need by stage</p></div></div>
              {['Scouting', 'Diagnostic', 'Proposal Prep', 'Funder Engagement', 'Disbursed', 'On Hold', 'Lost'].map((stage) => {
                const value = records
                  .filter((record) => record.stage === stage)
                  .reduce((total, record) => total + record.fundingNeed, 0)
                return (
                  <div className="analytics-value-row" key={stage}>
                    <span>{stage}</span>
                    <strong>{formatCurrency(value)}</strong>
                  </div>
                )
              })}
            </section>
          </div>
        </>
      )}

      {view === 'proposals' && (
        <>
          <section className="analytics-actions-row">
            <button type="button" className="secondary-button" onClick={exportProposals}>
              Export proposals CSV
            </button>
          </section>
          <div className="analytics-grid">
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Proposals by status</h2><p>Consultancy and funding proposals</p></div></div>
              <AnalyticsBarList counts={proposalCounts} emptyText="No proposals available." />
            </section>
            <section className="card analytics-chart-card">
              <div className="card-heading"><div><h2>Proposal mix</h2><p>Consultancy versus funding requests</p></div></div>
              <AnalyticsBarList
                counts={countBy(proposals, (proposal) => proposal.proposalType === 'consultancy' ? 'Consultancy' : 'Funding')}
                emptyText="No proposals available."
              />
            </section>
          </div>
        </>
      )}

      {view === 'readiness' && (
        <div className="analytics-grid">
          <section className="card analytics-chart-card">
            <div className="card-heading"><div><h2>Fundability bands</h2><p>Completed SME assessments</p></div></div>
            <AnalyticsBarList counts={readinessBands} emptyText="No completed assessments available." />
          </section>
          <section className="card analytics-chart-card">
            <div className="card-heading"><div><h2>Readiness summary</h2><p>Current assessment portfolio</p></div></div>
            <div className="analytics-readiness-score">
              <strong>{averageScore}</strong>
              <span>Average / 100</span>
            </div>
            <div className="analytics-value-row"><span>Completed assessments</span><strong>{completedAssessments.length}</strong></div>
            <div className="analytics-value-row"><span>Draft assessments</span><strong>{assessments.filter((assessment) => assessment.status === 'Draft').length}</strong></div>
          </section>
        </div>
      )}

      {view === 'delivery' && (
        <div className="analytics-grid">
          <section className="card analytics-chart-card">
            <div className="card-heading"><div><h2>Engagement delivery</h2><p>Current engagements and tasks</p></div></div>
            <div className="analytics-value-row"><span>Engagements</span><strong>{engagements.length}</strong></div>
            <div className="analytics-value-row"><span>Open tasks</span><strong>{openTasks}</strong></div>
            <div className="analytics-value-row"><span>Completed tasks</span><strong>{tasks.filter((task) => task.status === 'Completed').length}</strong></div>
          </section>
          <section className="card analytics-chart-card">
            <div className="card-heading"><div><h2>Document status</h2><p>Stored client document records</p></div></div>
            <AnalyticsBarList counts={documentStatusCounts} emptyText="No documents available." />
          </section>
        </div>
      )}
    </>
  )
}
