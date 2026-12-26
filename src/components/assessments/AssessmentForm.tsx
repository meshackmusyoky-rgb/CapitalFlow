import { useState, type FormEvent } from 'react'
import type {
  Assessment,
  AssessmentCategory,
  AssessmentCriterion,
  AssessmentStatus,
  Client,
  RatingLabel,
} from '../../types/models'
import type { AssessmentDraft } from '../../context/AssessmentContext'
import {
  createDefaultCriteria,
  fundabilityCategories,
  getFundabilityBand,
  ratingLabels,
  ratingMultipliers,
} from '../../data/fundabilityModel'
import {
  calculateFundabilityScore,
  formatScore,
} from '../../utils/fundability'
import { ClientSearchSelect } from '../ClientSearchSelect'
import { Icon } from '../Icon'

type Props = {
  clients: Client[]
  assessment?: Assessment
  onCancel: () => void
  onSubmit: (draft: AssessmentDraft) => void
}

const standardTiers = ['Tier 1', 'Tier 2', 'Tier 3']

export function AssessmentForm({
  clients,
  assessment,
  onCancel,
  onSubmit,
}: Props) {
  const [clientId, setClientId] = useState(assessment?.clientId ?? '')
  const [assessmentDate, setAssessmentDate] = useState(
    assessment?.assessmentDate ?? '2026-12-16',
  )
  const [status, setStatus] = useState<AssessmentStatus>(
    assessment?.status ?? 'Draft',
  )
  const [assessor, setAssessor] = useState(
    assessment?.assessor ?? 'Meshack Musyoki',
  )
  const [clientTier, setClientTier] = useState(
    assessment?.clientTier ?? '',
  )
  const [criteria, setCriteria] = useState<AssessmentCriterion[]>(
    assessment?.criteria.map((criterion) => ({ ...criterion }))
      ?? createDefaultCriteria(),
  )
  const [missingInformation, setMissingInformation] = useState(
    assessment?.missingInformation ?? '',
  )
  const [weaknesses, setWeaknesses] = useState(
    assessment?.weaknesses ?? '',
  )
  const [recommendations, setRecommendations] = useState(
    assessment?.recommendations ?? '',
  )
  const [actionPlan, setActionPlan] = useState(
    assessment?.actionPlan ?? '',
  )

  const tierOptions =
    clientTier && !standardTiers.includes(clientTier)
      ? [...standardTiers, clientTier]
      : standardTiers
  const activeClient = clients.find((client) => client.id === clientId)

  const categories: AssessmentCategory[] = fundabilityCategories.map(
    (category) => {
      const categoryCriteria = criteria.filter(
        (criterion) => criterion.categoryId === category.id,
      )
      return {
        ...category,
        score: Math.round(
          categoryCriteria.reduce(
            (total, criterion) => total + criterion.score,
            0,
        ) * 100,
        ) / 100,
      }
    },
  )

  const score = calculateFundabilityScore(categories)
  const band = getFundabilityBand(score)

  const updateRating = (
    criterionId: string,
    rating: RatingLabel,
  ) => {
    setCriteria((current) =>
      current.map((criterion) =>
        criterion.id === criterionId
          ? {
              ...criterion,
              rating,
              score:
                criterion.maxPoints * ratingMultipliers[rating],
            }
          : criterion,
      ),
    )
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeClient) {
      return
    }
    const strongest = [...categories].sort((a, b) => b.score / b.weight - a.score / a.weight).slice(0, 2)
    const weakest = [...categories].sort((a, b) => a.score / a.weight - b.score / b.weight).slice(0, 2)
    const narrativeSummary =
      `${activeClient.name} has been assessed using the Lindok Capital Fundability Scoring Model and achieves an overall score of ${score}/100, placing the business in the '${band.label}' category. ${band.recommendation} ` +
      `The assessment indicates particular strength in ${strongest.map((category) => category.name.toUpperCase()).join(' and ')}, while ${weakest.map((category) => category.name.toUpperCase()).join(' and ')} represent the primary areas requiring attention ahead of formal lender or investor engagement.`

    onSubmit({
      clientId,
      assessmentDate,
      status,
      categories,
      criteria,
      assessor,
      sector: activeClient.sector,
      clientTier,
      contactDetails: `${activeClient.contactName} · ${activeClient.phone} · ${activeClient.email}`,
      narrativeSummary,
      missingInformation,
      weaknesses,
      recommendations,
      actionPlan,
    })
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card assessment-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assessment-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">LIN DOK FUNDABILITY SCORING MODEL V5</span>
            <h2 id="assessment-form-title">
              {assessment
                ? 'Edit SME fundability assessment'
                : 'New SME fundability assessment'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            aria-label="Close assessment form"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="assessment-basics lindok-basics">
            <ClientSearchSelect
              clients={clients}
              value={clientId}
              onChange={setClientId}
            />
            <label>
              <span>Client reference number</span>
              <input
                value={activeClient?.clientNumber ?? ''}
                readOnly
                aria-label="Client reference number"
              />
            </label>
            <label>
              <span>Assessment date *</span>
              <input
                type="date"
                value={assessmentDate}
                onChange={(event) => setAssessmentDate(event.target.value)}
                required
              />
            </label>
            <label>
              <span>Assessed by</span>
              <input
                value={assessor}
                onChange={(event) => setAssessor(event.target.value)}
              />
            </label>
            <label>
              <span>Client tier</span>
              <select
                value={clientTier}
                onChange={(event) => setClientTier(event.target.value)}
              >
                <option value="">Select tier</option>
                {tierOptions.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Status</span>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as AssessmentStatus)
                }
              >
                <option value="Draft">Draft</option>
                <option value="Completed">Completed</option>
              </select>
            </label>
          </div>

          <div className="assessment-section-heading">
            <div>
              <h3>23 fundability criteria</h3>
              <p>
                Excellent 100% · Strong 80% · Adequate 60% · Weak 35% ·
                Critical Gap 10%
              </p>
            </div>
            <div className="score-preview">
              <strong>{score}</strong>
              <span>/100</span>
              <small>{band.label}</small>
            </div>
          </div>

          <div className="criterion-list">
            {fundabilityCategories.map((category) => (
              <section className="criterion-category" key={category.id}>
                <h4>
                  {category.name}
                  <span>{category.weight} points</span>
                </h4>
                {criteria
                  .filter((criterion) => criterion.categoryId === category.id)
                  .map((criterion) => (
                    <div className="criterion-row" key={criterion.id}>
                      <div>
                        <span>{criterion.id}</span>
                        <strong>{criterion.name}</strong>
                        <small>{criterion.description}</small>
                      </div>
                      <label>
                        <span>Rating</span>
                        <select
                          aria-label={`${criterion.name} rating`}
                          value={criterion.rating}
                          onChange={(event) =>
                            updateRating(
                              criterion.id,
                              event.target.value as RatingLabel,
                            )
                          }
                        >
                          {ratingLabels.map((rating) => (
                            <option key={rating} value={rating}>
                              {rating}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="criterion-score">
                        <strong>{formatScore(criterion.score)}</strong>
                        <small>/ {criterion.maxPoints}</small>
                      </div>
                    </div>
                  ))}
              </section>
            ))}
          </div>

          <div className="form-grid assessment-narratives">
            <label>
              <span>Missing information</span>
              <textarea rows={3} value={missingInformation} onChange={(event) => setMissingInformation(event.target.value)} />
            </label>
            <label>
              <span>Identified weaknesses</span>
              <textarea rows={3} value={weaknesses} onChange={(event) => setWeaknesses(event.target.value)} />
            </label>
            <label>
              <span>Recommendations</span>
              <textarea rows={3} value={recommendations} onChange={(event) => setRecommendations(event.target.value)} />
            </label>
            <label>
              <span>Action plan</span>
              <textarea rows={3} value={actionPlan} onChange={(event) => setActionPlan(event.target.value)} />
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button" disabled={!activeClient}>
              {assessment ? 'Save assessment' : 'Create assessment'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
