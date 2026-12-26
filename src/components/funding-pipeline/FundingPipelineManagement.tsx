import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFundingPipeline } from '../../context/useFundingPipeline'
import { useAssessments } from '../../context/useAssessments'
import { useClients } from '../../context/useClients'
import type {
  FundingPipelineRecord,
  FundingPipelineRecordDraft,
  FundingPipelineStage,
} from '../../types/models'
import { Icon } from '../Icon'
import { FundingPipelineForm } from './FundingPipelineForm'
import { PipelineBoard } from './PipelineBoard'
import { pipelineSummary } from '../../utils/insights'
import { useToast } from '../../context/useToast'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; record: FundingPipelineRecord }

const stages: FundingPipelineStage[] = [
  'Scouting',
  'Diagnostic',
  'Proposal Prep',
  'Funder Engagement',
  'Disbursed',
  'On Hold',
  'Lost',
]

function toDraft(record: FundingPipelineRecord): FundingPipelineRecordDraft {
  const {
    clientId,
    clientTier,
    stage,
    dateOnboarded,
    fundingNeed,
    fundabilityScore,
    nextAction,
    nextActionDate,
    notes,
  } = record
  return {
    clientId,
    clientTier,
    stage,
    dateOnboarded,
    fundingNeed,
    fundabilityScore,
    nextAction,
    nextActionDate,
    notes,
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
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function stageClass(stage: FundingPipelineStage) {
  return stage.toLowerCase().replaceAll(' ', '-')
}

export function FundingPipelineManagement() {
  const { records, createRecord, updateRecord, deleteRecord } =
    useFundingPipeline()
  const { clients } = useClients()
  const { assessments } = useAssessments()
  const [query, setQuery] = useSeededQuery()
  const [stageFilter, setStageFilter] = useState<'All' | FundingPipelineStage>(
    'All',
  )
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const { notify } = useToast()
  const [view, setView] = useState<'table' | 'board'>(() => {
    try {
      return window.localStorage.getItem('capitalflow.pipeline.view') === 'board'
        ? 'board'
        : 'table'
    } catch {
      return 'table'
    }
  })
  const chooseView = (next: 'table' | 'board') => {
    setView(next)
    try {
      window.localStorage.setItem('capitalflow.pipeline.view', next)
    } catch {
      // View preference is optional.
    }
  }
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  const latestAssessmentByClient = useMemo(() => {
    const latest = new Map<string, (typeof assessments)[number]>()
    assessments
      .filter((assessment) => assessment.status === 'Completed')
      .forEach((assessment) => {
        const current = latest.get(assessment.clientId)
        if (!current || assessment.assessmentDate > current.assessmentDate) {
          latest.set(assessment.clientId, assessment)
        }
      })
    return latest
  }, [assessments])

  const visibleRecords = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return records.filter((record) => {
      const client = clients.find((item) => item.id === record.clientId)
      const assessment = latestAssessmentByClient.get(record.clientId)
      const matchesStage =
        stageFilter === 'All' || record.stage === stageFilter
      const matchesQuery =
        !normalized ||
        [
          client?.clientNumber ?? '',
          client?.name ?? '',
          client?.sector ?? '',
          client?.contactName ?? '',
          client?.phone ?? '',
          client?.email ?? '',
          record.clientTier,
          record.stage,
          String(record.fundingNeed),
          String(record.fundabilityScore ?? assessment?.score ?? ''),
          record.nextAction,
          record.notes,
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesStage && matchesQuery
    })
  }, [
    clients,
    latestAssessmentByClient,
    query,
    records,
    stageFilter,
  ])

  const summary = pipelineSummary(records, today)
  const activeCount = summary.active
  const totalFundingNeed = summary.totalFundingNeed
  const disbursedCount = summary.disbursed
  const dueActions = summary.dueActions
  const pipelineClientIds = new Set(records.map((record) => record.clientId))
  const clientsAvailable = clients.filter(
    (client) => !pipelineClientIds.has(client.id),
  )

  const submitForm = (draft: FundingPipelineRecordDraft) => {
    if (formMode.type === 'edit') {
      updateRecord(formMode.record.id, draft)
    } else {
      createRecord(draft)
    }
    setFormMode({ type: 'closed' })
  }

  const changeStage = (record: FundingPipelineRecord, stage: FundingPipelineStage) => {
    if (record.stage === stage) return
    const previous = record.stage
    updateRecord(record.id, { ...toDraft(record), stage })
    const client = clients.find((item) => item.id === record.clientId)
    notify({
      message: `${client?.name ?? 'Client'} moved to ${stage}`,
      action: {
        label: 'Undo',
        onClick: () => updateRecord(record.id, { ...toDraft(record), stage: previous }),
      },
    })
  }

  const removeRecord = (record: FundingPipelineRecord) => {
    const client = clients.find((item) => item.id === record.clientId)
    if (
      window.confirm(
        `Remove ${client?.name ?? 'this client'} from the funding pipeline?`,
      )
    ) {
      deleteRecord(record.id)
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">CLIENT FUNDING JOURNEY</span>
          <h1>Funding Pipeline</h1>
          <p>
            Follow each client from initial scouting through funder engagement
            and disbursement.
          </p>
        </div>
        <button
          className="primary-button"
          onClick={() => setFormMode({ type: 'create' })}
          disabled={clientsAvailable.length === 0}
        >
          <Icon name="plus" size={18} /> Add client
        </button>
      </div>

      {clients.length === 0 && (
        <p className="funding-pipeline-prerequisite">
          Add a client in <Link to="/clients">Client Management</Link> before
          starting a funding pipeline record.
        </p>
      )}
      {clients.length > 0 && clientsAvailable.length === 0 && (
        <p className="funding-pipeline-prerequisite">
          All registered clients are in the pipeline. Add a new client in{' '}
          <Link to="/clients">Client Management</Link> to create another row.
        </p>
      )}

      <section
        className="client-summary assessment-summary funding-pipeline-summary"
        aria-label="Funding pipeline summary"
      >
        <div>
          <span>Clients in pipeline</span>
          <strong>{records.length}</strong>
        </div>
        <div>
          <span>Active pipeline</span>
          <strong>{activeCount}</strong>
        </div>
        <div>
          <span>Total funding need</span>
          <strong>{formatCurrency(totalFundingNeed)}</strong>
        </div>
        <div>
          <span>Disbursed</span>
          <strong>{disbursedCount}</strong>
        </div>
        <div>
          <span>Actions due</span>
          <strong>{dueActions}</strong>
        </div>
      </section>

      <section className="card funding-pipeline-panel">
        <div className="funding-pipeline-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search funding pipeline"
              placeholder="Search client, reference, sector or next action..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <label>
            <span className="sr-only">Funding pipeline stage filter</span>
            <select
              aria-label="Funding pipeline stage filter"
              value={stageFilter}
              onChange={(event) =>
                setStageFilter(
                  event.target.value as 'All' | FundingPipelineStage,
                )
              }
            >
              <option value="All">All stages</option>
              {stages.map((stage) => (
                <option key={stage}>{stage}</option>
              ))}
            </select>
          </label>
          <span className="funding-pipeline-count">
            {visibleRecords.length} of {records.length} clients
          </span>
          <div className="segmented" role="group" aria-label="Pipeline view">
            <button
              type="button"
              className={view === 'table' ? 'active' : ''}
              aria-pressed={view === 'table'}
              onClick={() => chooseView('table')}
            >
              Table
            </button>
            <button
              type="button"
              className={view === 'board' ? 'active' : ''}
              aria-pressed={view === 'board'}
              onClick={() => chooseView('board')}
            >
              Board
            </button>
          </div>
        </div>

        {view === 'board' && (
          <PipelineBoard
            stages={stageFilter === 'All' ? stages : [stageFilter]}
            records={visibleRecords}
            clients={clients}
            today={today}
            scoreFor={(record) =>
              record.fundabilityScore ??
              latestAssessmentByClient.get(record.clientId)?.score ??
              null
            }
            onMove={changeStage}
            onEdit={(record) => setFormMode({ type: 'edit', record })}
          />
        )}

        <div
          hidden={view === 'board'}
          className="funding-pipeline-table-scroll"
          role="region"
          aria-label="Funding pipeline records"
          tabIndex={0}
        >
          <table className="funding-pipeline-table">
            <caption className="sr-only">
              Client funding pipeline from scouting through disbursement
            </caption>
            <thead>
              <tr>
                <th scope="col">Client reference</th>
                <th scope="col">Client name</th>
                <th scope="col">Sector</th>
                <th scope="col">Client tier</th>
                <th scope="col">Stage</th>
                <th scope="col">Date onboarded</th>
                <th scope="col">Funding need (KES)</th>
                <th scope="col">Fundability score</th>
                <th scope="col">Contact person</th>
                <th scope="col">Contact info</th>
                <th scope="col">Next action</th>
                <th scope="col">Next action date</th>
                <th scope="col">Notes</th>
                <th scope="col">Manage</th>
              </tr>
            </thead>
            <tbody>
              {visibleRecords.length === 0 ? (
                <tr>
                  <td className="funding-pipeline-empty" colSpan={14}>
                    {records.length === 0
                      ? 'No clients in the funding pipeline yet. Add a client to get started.'
                      : 'No clients match your search or stage filter.'}
                  </td>
                </tr>
              ) : (
                visibleRecords.map((record) => {
                  const client = clients.find(
                    (item) => item.id === record.clientId,
                  )
                  const assessment = latestAssessmentByClient.get(record.clientId)
                  const tier = record.clientTier || assessment?.clientTier || ''
                  const score =
                    record.fundabilityScore ?? assessment?.score ?? null
                  return (
                    <tr key={record.id}>
                      <td className="pipeline-reference">
                        {client?.clientNumber ?? '—'}
                      </td>
                      <td className="pipeline-client-name">
                        {client?.name ?? 'Client not in register'}
                      </td>
                      <td>{client?.sector || '—'}</td>
                      <td>{tier || '—'}</td>
                      <td>
                        <select
                          className={`pipeline-stage-select ${stageClass(record.stage)}`}
                          aria-label={`Update ${client?.name ?? 'client'} pipeline stage`}
                          value={record.stage}
                          onChange={(event) =>
                            changeStage(
                              record,
                              event.target.value as FundingPipelineStage,
                            )
                          }
                        >
                          {stages.map((stage) => (
                            <option key={stage}>{stage}</option>
                          ))}
                        </select>
                      </td>
                      <td>{formatDate(record.dateOnboarded)}</td>
                      <td className="pipeline-amount">
                        {formatCurrency(record.fundingNeed)}
                      </td>
                      <td>
                        {score === null ? '—' : `${score}/100`}
                      </td>
                      <td>{client?.contactName || '—'}</td>
                      <td>{client?.phone || client?.email || '—'}</td>
                      <td className="pipeline-action" title={record.nextAction}>
                        {record.nextAction || '—'}
                      </td>
                      <td>{formatDate(record.nextActionDate)}</td>
                      <td className="pipeline-notes" title={record.notes}>
                        {record.notes || '—'}
                      </td>
                      <td>
                        <div className="pipeline-row-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            aria-label={`Edit ${client?.name ?? 'client'}`}
                            onClick={() =>
                              setFormMode({ type: 'edit', record })
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger-button"
                            aria-label={`Remove ${client?.name ?? 'client'} from pipeline`}
                            onClick={() => removeRecord(record)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {formMode.type !== 'closed' && (
        <FundingPipelineForm
          record={formMode.type === 'edit' ? formMode.record : undefined}
          clients={
            formMode.type === 'create' ? clientsAvailable : clients
          }
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submitForm}
        />
      )}
    </>
  )
}
