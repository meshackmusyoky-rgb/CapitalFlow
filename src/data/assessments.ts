import type { AssessmentCategory } from '../types/models'

export const defaultAssessmentCategories: AssessmentCategory[] = [
  { id: 'financial-performance', name: 'Financial performance', weight: 25, score: 0 },
  { id: 'business-market', name: 'Business model and market', weight: 20, score: 0 },
  { id: 'management-governance', name: 'Management and governance', weight: 15, score: 0 },
  { id: 'legal-compliance', name: 'Legal and compliance readiness', weight: 15, score: 0 },
  { id: 'cash-flow', name: 'Cash flow and repayment capacity', weight: 15, score: 0 },
  { id: 'documentation', name: 'Documentation readiness', weight: 10, score: 0 },
]
