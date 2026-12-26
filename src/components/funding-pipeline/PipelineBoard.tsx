import { useState } from 'react'
import type {
  Client,
  FundingPipelineRecord,
  FundingPipelineStage,
} from '../../types/models'
import { daysBetween, formatCompactCurrency, plural } from '../../utils/insights'

type PipelineBoardProps = {
  stages: FundingPipelineStage[]
  records: FundingPipelineRecord[]
  clients: Client[]
  scoreFor: (record: FundingPipelineRecord) => number | null
  today: string
  onMove: (record: FundingPipelineRecord, stage: FundingPipelineStage) => void
  onEdit: (record: FundingPipelineRecord) => void
}

function stageClass(stage: FundingPipelineStage) {
  return stage.toLowerCase().replaceAll(' ', '-')
}

export function PipelineBoard({
  stages,
  records,
  clients,
  scoreFor,
  today,
  onMove,
  onEdit,
}: PipelineBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<FundingPipelineStage | null>(null)

  const drop = (stage: FundingPipelineStage) => {
    const record = records.find((item) => item.id === draggingId)
    setDraggingId(null)
    setOverStage(null)
    if (record && record.stage !== stage) onMove(record, stage)
  }

  return (
    <div className="board" role="region" aria-label="Funding pipeline board">
      {stages.map((stage) => {
        const inStage = records.filter((record) => record.stage === stage)
        const total = inStage.reduce((sum, record) => sum + record.fundingNeed, 0)
        return (
          <section
            key={stage}
            className={`board-column ${stageClass(stage)} ${
              overStage === stage ? 'is-over' : ''
            }`}
            aria-label={`${stage} column`}
            onDragOver={(event) => {
              event.preventDefault()
              if (overStage !== stage) setOverStage(stage)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                setOverStage(null)
              }
            }}
            onDrop={(event) => {
              event.preventDefault()
              drop(stage)
            }}
          >
            <header>
              <span className="board-dot" />
              <strong>{stage}</strong>
              <span className="board-count">{inStage.length}</span>
              <small>{formatCompactCurrency(total)}</small>
            </header>
            <div className="board-cards">
              {inStage.length === 0 && (
                <p className="board-empty">Drop a client here</p>
              )}
              {inStage.map((record) => {
                const client = clients.find((item) => item.id === record.clientId)
                const score = scoreFor(record)
                const days = record.nextActionDate
                  ? daysBetween(today, record.nextActionDate)
                  : Number.NaN
                const overdue =
                  !Number.isNaN(days) &&
                  days <= 0 &&
                  stage !== 'Disbursed' &&
                  stage !== 'Lost'
                return (
                  <article
                    key={record.id}
                    className={`board-card ${
                      draggingId === record.id ? 'is-dragging' : ''
                    }`}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', record.id)
                      setDraggingId(record.id)
                    }}
                    onDragEnd={() => {
                      setDraggingId(null)
                      setOverStage(null)
                    }}
                  >
                    <div className="board-card-top">
                      <strong>{client?.name ?? 'Client not in register'}</strong>
                      {score !== null && (
                        <span
                          className={`score-pill ${
                            score >= 65 ? 'good' : score >= 35 ? 'warn' : 'bad'
                          }`}
                          title="Fundability score"
                        >
                          {score}
                        </span>
                      )}
                    </div>
                    <small>
                      {client?.clientNumber ?? '—'} · {client?.sector ?? '—'}
                    </small>
                    <span className="board-amount">
                      {formatCompactCurrency(record.fundingNeed)}
                    </span>
                    {record.nextAction && (
                      <p className="board-next">{record.nextAction}</p>
                    )}
                    {record.nextActionDate && (
                      <span className={`due-chip ${overdue ? 'overdue' : ''}`}>
                        {days < 0
                          ? `${plural(Math.abs(days), 'day')} overdue`
                          : days === 0
                            ? 'Due today'
                            : `In ${plural(days, 'day')}`}
                      </span>
                    )}
                    <div className="board-card-actions">
                      <select
                        aria-label={`Move ${client?.name ?? 'client'} to another stage`}
                        value={record.stage}
                        onChange={(event) =>
                          onMove(record, event.target.value as FundingPipelineStage)
                        }
                      >
                        {stages.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                      <button type="button" onClick={() => onEdit(record)}>
                        Edit
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
