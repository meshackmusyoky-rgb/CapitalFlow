import { useContext } from 'react'
import { FundingPipelineContext } from './FundingPipelineContext'

export function useFundingPipeline() {
  const context = useContext(FundingPipelineContext)
  if (!context) {
    throw new Error(
      'useFundingPipeline must be used within FundingPipelineProvider',
    )
  }
  return context
}
