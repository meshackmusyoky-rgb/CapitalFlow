import { assessmentSummary } from '../../utils/insights'
import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useAssessments } from '../../context/useAssessments'
import { useClients } from '../../context/useClients'
import type { Assessment, AssessmentStatus } from '../../types/models'
import type { AssessmentDraft } from '../../context/AssessmentContext'
import { Icon } from '../Icon'
import { AssessmentDetails } from './AssessmentDetails'
import { AssessmentForm } from './AssessmentForm'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; assessment: Assessment }

export function AssessmentManagement() {
  const { assessments, createAssessment, updateAssessment, deleteAssessment } =
    useAssessments()
  const { clients } = useClients()
  const [query, setQuery] = useSeededQuery()
  const [statusFilter, setStatusFilter] = useState<'All' | AssessmentStatus>(
    'All',
  )
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [selectedAssessment, setSelectedAssessment] =
    useState<Assessment | undefined>()

  const visibleAssessments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return assessments.filter((assessment) => {
      const client = clients.find((item) => item.id === assessment.clientId)
      const matchesStatus =
        statusFilter === 'All' || assessment.status === statusFilter
      const matchesQuery =
        !normalizedQuery ||
        [
          assessment.assessmentNumber,
          client?.name ?? '',
          client?.sector ?? '',
        ].some((value) => value.toLowerCase().includes(normalizedQuery))
      return matchesStatus && matchesQuery
    })
  }, [assessments, clients, query, statusFilter])

  const submitAssessment = (draft: AssessmentDraft) => {
    if (formMode.type === 'edit') {
      updateAssessment(formMode.assessment.id, draft)
    } else {
      createAssessment(draft)
    }
    setFormMode({ type: 'closed' })
  }

  const removeAssessment = () => {
    if (
      selectedAssessment &&
      window.confirm(
        `Delete ${selectedAssessment.assessmentNumber}? This cannot be undone.`,
      )
    ) {
      deleteAssessment(selectedAssessment.id)
      setSelectedAssessment(undefined)
    }
  }

  const summary = assessmentSummary(assessments)
  const completedCount = summary.completed
  const averageScore = summary.averageScore

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">LINDOK FUNDABILITY SCORING MODEL</span>
          <h1>SME Fundability Assessment</h1>
          <p>Evaluate funding readiness using a versioned advisory model.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => setFormMode({ type: 'create' })}
          disabled={clients.length === 0}
        >
          <Icon name="plus" size={18} /> New assessment
        </button>
      </div>

      {clients.length === 0 && (
        <div className="weight-warning">
          Register at least one client before creating an assessment.
        </div>
      )}

      <section className="client-summary assessment-summary" aria-label="Assessment summary">
        <div>
          <span>Total assessments</span>
          <strong>{assessments.length}</strong>
        </div>
        <div>
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </div>
        <div>
          <span>Average score</span>
          <strong>{averageScore}/100</strong>
        </div>
      </section>

      <section className="card client-register">
        <div className="client-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search assessments"
              placeholder="Search client or assessment ID..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <label className="status-filter">
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as 'All' | AssessmentStatus,
                )
              }
            >
              <option value="All">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="Completed">Completed</option>
            </select>
          </label>
        </div>

        <div className="assessment-list-head">
          <span>ASSESSMENT / CLIENT</span>
          <span>DATE</span>
          <span>SCORE</span>
          <span>STATUS</span>
          <span>ACTIONS</span>
        </div>

        {visibleAssessments.length === 0 ? (
          <div className="empty-state">
            <span className="placeholder-icon">
              <Icon name="assessment" size={24} />
            </span>
            <strong>No assessments found</strong>
            <p>Create an assessment for an existing SME client.</p>
          </div>
        ) : (
          visibleAssessments.map((assessment) => {
            const client = clients.find(
              (item) => item.id === assessment.clientId,
            )
            return (
              <div className="assessment-list-row" key={assessment.id}>
                <span className="client-name">
                  <span className="client-avatar">
                    {client?.initials ?? 'SM'}
                  </span>
                  <span>
                    <strong>{client?.name ?? 'Unknown client'}</strong>
                    <small>{assessment.assessmentNumber}</small>
                  </span>
                </span>
                <span>{assessment.assessmentDate}</span>
                <span className="assessment-score-cell">
                  <strong>{assessment.score}</strong>
                  <small>/100</small>
                </span>
                <span>
                  <small
                    className={`status ${
                      assessment.status === 'Completed'
                        ? 'active'
                        : 'assessing'
                    }`}
                  >
                    {assessment.status}
                  </small>
                </span>
                <span className="row-actions">
                  <button
                    type="button"
                    onClick={() => setSelectedAssessment(assessment)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormMode({ type: 'edit', assessment })
                    }
                  >
                    Edit
                  </button>
                </span>
              </div>
            )
          })
        )}
      </section>

      {formMode.type !== 'closed' && (
        <AssessmentForm
          clients={clients}
          assessment={
            formMode.type === 'edit' ? formMode.assessment : undefined
          }
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submitAssessment}
        />
      )}

      {selectedAssessment && (
        <AssessmentDetails
          assessment={selectedAssessment}
          client={clients.find(
            (client) => client.id === selectedAssessment.clientId,
          )}
          onClose={() => setSelectedAssessment(undefined)}
          onEdit={() => {
            setFormMode({
              type: 'edit',
              assessment: selectedAssessment,
            })
            setSelectedAssessment(undefined)
          }}
          onDelete={removeAssessment}
        />
      )}
    </>
  )
}
