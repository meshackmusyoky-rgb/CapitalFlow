import { createContext } from 'react'
import type {
  FundingPipelineRecord,
  FundingPipelineRecordDraft,
} from '../types/models'

export type FundingPipelineContextValue = {
  records: FundingPipelineRecord[]
  createRecord: (draft: FundingPipelineRecordDraft) => FundingPipelineRecord
  updateRecord: (
    recordId: string,
    draft: FundingPipelineRecordDraft,
  ) => void
  deleteRecord: (recordId: string) => void
}

export const FundingPipelineContext = createContext<
  FundingPipelineContextValue | undefined
>(undefined)
