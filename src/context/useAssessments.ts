import { useContext } from 'react'
import { AssessmentContext } from './AssessmentContext'

export function useAssessments() {
  const context = useContext(AssessmentContext)

  if (!context) {
    throw new Error(
      'useAssessments must be used within AssessmentProvider',
    )
  }
  return context
}
