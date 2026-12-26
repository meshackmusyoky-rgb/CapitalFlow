import { useMemo, useState, type PropsWithChildren } from 'react'
import type {
  Engagement,
  EngagementDraft,
  WorkTask,
  WorkTaskDraft,
} from '../types/models'
import {
  EngagementContext,
  type EngagementContextValue,
} from './EngagementContext'
import { useDemoSession } from './useDemoSession'

const ENGAGEMENT_KEY = 'capitalflow.engagements.v1'
const TASK_KEY = 'capitalflow.tasks.v1'

type EngagementStore = Record<string, Engagement[]>
type TaskStore = Record<string, WorkTask[]>

function readStore<T>(key: string): Record<string, T[]> {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored) return JSON.parse(stored) as Record<string, T[]>
  } catch {
    // Keep the module usable in memory when browser storage is unavailable.
  }
  return {}
}

function createEngagementNumber(
  organizationId: string,
  engagements: Engagement[],
) {
  const prefix =
    organizationId === 'northstar'
      ? 'NA'
      : organizationId === 'mavuno'
        ? 'MF'
        : 'AA'
  const highest = engagements.reduce((current, engagement) => {
    const suffix = engagement.engagementNumber.split('-').at(-1)
    const parsed = suffix ? Number.parseInt(suffix, 10) : 0
    return Number.isNaN(parsed) ? current : Math.max(current, parsed)
  }, 0)
  return `CFE-${prefix}-${String(highest + 1).padStart(4, '0')}`
}

export function EngagementProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [engagementStore, setEngagementStore] = useState<EngagementStore>(() =>
    readStore<Engagement>(ENGAGEMENT_KEY),
  )
  const [taskStore, setTaskStore] = useState<TaskStore>(() =>
    readStore<WorkTask>(TASK_KEY),
  )
  const engagements = useMemo(
    () => engagementStore[activeOrganization.id] ?? [],
    [activeOrganization.id, engagementStore],
  )
  const tasks = useMemo(
    () => taskStore[activeOrganization.id] ?? [],
    [activeOrganization.id, taskStore],
  )

  const value = useMemo<EngagementContextValue>(() => {
    const saveEngagementStore = (nextStore: EngagementStore) => {
      window.localStorage.setItem(ENGAGEMENT_KEY, JSON.stringify(nextStore))
      setEngagementStore(nextStore)
    }
    const saveTaskStore = (nextStore: TaskStore) => {
      window.localStorage.setItem(TASK_KEY, JSON.stringify(nextStore))
      setTaskStore(nextStore)
    }

    return {
      engagements,
      tasks,
      createEngagement: (draft: EngagementDraft) => {
        const now = new Date().toISOString()
        const engagement: Engagement = {
          ...draft,
          id: `engagement-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId: activeOrganization.id,
          engagementNumber: createEngagementNumber(
            activeOrganization.id,
            engagementStore[activeOrganization.id] ?? [],
          ),
          createdAt: now,
          updatedAt: now,
        }
        saveEngagementStore({
          ...engagementStore,
          [activeOrganization.id]: [
            engagement,
            ...(engagementStore[activeOrganization.id] ?? []),
          ],
        })
        return engagement
      },
      updateEngagement: (engagementId: string, draft: EngagementDraft) => {
        saveEngagementStore({
          ...engagementStore,
          [activeOrganization.id]: (
            engagementStore[activeOrganization.id] ?? []
          ).map((engagement) =>
            engagement.id === engagementId
              ? { ...engagement, ...draft, updatedAt: new Date().toISOString() }
              : engagement,
          ),
        })
      },
      deleteEngagement: (engagementId: string) => {
        saveEngagementStore({
          ...engagementStore,
          [activeOrganization.id]: (
            engagementStore[activeOrganization.id] ?? []
          ).filter((engagement) => engagement.id !== engagementId),
        })
        saveTaskStore({
          ...taskStore,
          [activeOrganization.id]: (taskStore[activeOrganization.id] ?? []).filter(
            (task) => task.engagementId !== engagementId,
          ),
        })
      },
      createTask: (draft: WorkTaskDraft) => {
        const now = new Date().toISOString()
        const task: WorkTask = {
          ...draft,
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId: activeOrganization.id,
          createdAt: now,
          updatedAt: now,
        }
        saveTaskStore({
          ...taskStore,
          [activeOrganization.id]: [
            task,
            ...(taskStore[activeOrganization.id] ?? []),
          ],
        })
        return task
      },
      updateTask: (taskId: string, draft: WorkTaskDraft) => {
        saveTaskStore({
          ...taskStore,
          [activeOrganization.id]: (taskStore[activeOrganization.id] ?? []).map(
            (task) =>
              task.id === taskId
                ? { ...task, ...draft, updatedAt: new Date().toISOString() }
                : task,
          ),
        })
      },
      deleteTask: (taskId: string) => {
        saveTaskStore({
          ...taskStore,
          [activeOrganization.id]: (taskStore[activeOrganization.id] ?? []).filter(
            (task) => task.id !== taskId,
          ),
        })
      },
    }
  }, [activeOrganization.id, engagements, engagementStore, taskStore, tasks])

  return (
    <EngagementContext.Provider value={value}>
      {children}
    </EngagementContext.Provider>
  )
}
