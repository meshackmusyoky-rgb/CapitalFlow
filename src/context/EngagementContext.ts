import { createContext } from 'react'
import type {
  Engagement,
  EngagementDraft,
  WorkTask,
  WorkTaskDraft,
} from '../types/models'

export type EngagementContextValue = {
  engagements: Engagement[]
  tasks: WorkTask[]
  createEngagement: (draft: EngagementDraft) => Engagement
  updateEngagement: (engagementId: string, draft: EngagementDraft) => void
  deleteEngagement: (engagementId: string) => void
  createTask: (draft: WorkTaskDraft) => WorkTask
  updateTask: (taskId: string, draft: WorkTaskDraft) => void
  deleteTask: (taskId: string) => void
}

export const EngagementContext = createContext<
  EngagementContextValue | undefined
>(undefined)
