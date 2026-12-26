import { createContext } from 'react'
import type { Assessment } from '../types/models'

export type AssessmentDraft = Omit<
  Assessment,
  'id' | 'organizationId' | 'assessmentNumber' | 'score' | 'methodologyVersion' | 'fundabilityBand' | 'createdAt' | 'updatedAt'
>

export type AssessmentContextValue = {
  assessments: Assessment[]
  createAssessment: (draft: AssessmentDraft) => Assessment
  updateAssessment: (assessmentId: string, draft: AssessmentDraft) => void
  deleteAssessment: (assessmentId: string) => void
}

export const AssessmentContext = createContext<
  AssessmentContextValue | undefined
>(undefined)
