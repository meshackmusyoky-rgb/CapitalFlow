import { colorAt } from '../../utils/palette'
import { formatScore } from '../../utils/fundability'
import type { Assessment, Client } from '../../types/models'
import { Icon } from '../Icon'

type AssessmentDetailsProps = {
  assessment: Assessment
  client?: Client
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}

export function AssessmentDetails({
  assessment,
  client,
  onClose,
  onEdit,
  onDelete,
}: AssessmentDetailsProps) {
  const printReport = () => {
    window.print()
  }

  const downloadReport = () => {
    const categoryLines = assessment.categories
      .map(
        (category) =>
          `${category.name}: ${formatScore(category.score)}/${category.weight} (${Math.round(
            (category.score / category.weight) * 100,
          )}% achieved)`,
      )
      .join('\n')
    const report = [
      'LIN DOK CAPITAL FUNDABILITY ASSESSMENT',
      `Assessment Reference: ${assessment.assessmentNumber}`,
      `Client: ${client?.name ?? ''}`,
      `Client Reference: ${assessment.assessmentNumber}`,
      `Date: ${assessment.assessmentDate}`,
      `Assessor: ${assessment.assessor}`,
      `Overall Score: ${assessment.score}/100`,
      `Fundability Band: ${assessment.fundabilityBand}`,
      '',
      'NARRATIVE SUMMARY',
      assessment.narrativeSummary,
      '',
      'CATEGORY PERFORMANCE',
      categoryLines,
      '',
      'MISSING INFORMATION',
      assessment.missingInformation || 'Not provided',
      'WEAKNESSES',
      assessment.weaknesses || 'Not provided',
      'RECOMMENDATIONS',
      assessment.recommendations || 'Not provided',
      'ACTION PLAN',
      assessment.actionPlan || 'Not provided',
    ].join('\n')

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${assessment.assessmentNumber}-fundability-report.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card assessment-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assessment-details-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">
              {assessment.assessmentNumber}
            </span>
            <h2 id="assessment-details-title">
              {client?.name ?? 'Client assessment'}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close assessment details"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="assessment-details-content">
          <div className="assessment-result">
            <div className="assessment-score-ring">
              <strong>{assessment.score}</strong>
              <span>/100</span>
            </div>

            <div className="narrative-report">
              <span>Narrative summary</span>
              <p>{assessment.narrativeSummary}</p>
            </div>
            <div>
              <span>Status</span>
              <strong>{assessment.status}</strong>
              <span>Methodology</span>
              <strong>{assessment.methodologyVersion}</strong>
            </div>
          </div>

          <div className="assessment-category-results">
            {assessment.categories.map((category, index) => (
              <div key={category.id}>
                <div>
                  <strong>{category.name}</strong>
                  <span>{category.weight}% weight</span>
                </div>
                <div className="assessment-result-track">
                  <span
                    style={{
                      width: `${Math.min(100, (category.score / category.weight) * 100)}%`,
                      background: colorAt(index),
                    }}
                  />
                </div>
                <strong>
                  {formatScore(category.score)}
                  <small>/{category.weight}</small>
                </strong>
              </div>
            ))}
          </div>

          {[
            ['Missing information', assessment.missingInformation],
            ['Identified weaknesses', assessment.weaknesses],
            ['Recommendations', assessment.recommendations],
            ['Action plan', assessment.actionPlan],
          ].map(([label, value]) => (
            <div className="details-block" key={label}>
              <span>{label}</span>
              <p>{value || 'Not provided.'}</p>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="danger-button"
            onClick={onDelete}
          >
            Delete assessment
          </button>
          <button type="button" className="secondary-button" onClick={downloadReport}>
            Download report
          </button>
          <button type="button" className="secondary-button" onClick={printReport}>
            Print report
          </button>
          <button type="button" className="primary-button" onClick={onEdit}>
            Edit assessment
          </button>
        </div>
      </section>
    </div>
  )
}
