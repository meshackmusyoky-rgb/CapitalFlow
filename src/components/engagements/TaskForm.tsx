import { useState, type FormEvent } from 'react'
import type {
  Engagement,
  TaskPriority,
  TaskStatus,
  WorkTask,
  WorkTaskDraft,
} from '../../types/models'
import { Icon } from '../Icon'

type TaskFormProps = {
  task?: WorkTask
  engagements: Engagement[]
  defaultEngagementId?: string
  onCancel: () => void
  onSubmit: (draft: WorkTaskDraft) => void
}

const statuses: TaskStatus[] = [
  'Not started',
  'In progress',
  'Waiting',
  'Completed',
  'Cancelled',
]

const priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent']

export function TaskForm({
  task,
  engagements,
  defaultEngagementId,
  onCancel,
  onSubmit,
}: TaskFormProps) {
  const initialEngagement =
    task?.engagementId ??
    defaultEngagementId ??
    engagements[0]?.id ??
    ''
  const initialEngagementRecord = engagements.find(
    (engagement) => engagement.id === initialEngagement,
  )
  const [draft, setDraft] = useState<WorkTaskDraft>(
    task
      ? {
          engagementId: task.engagementId,
          clientId: task.clientId,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignee: task.assignee,
          dueDate: task.dueDate,
          completedDate: task.completedDate,
        }
      : {
          engagementId: initialEngagement,
          clientId: initialEngagementRecord?.clientId ?? '',
          title: '',
          description: '',
          status: 'Not started',
          priority: 'Medium',
          assignee: '',
          dueDate: '',
          completedDate: '',
        },
  )

  const update = <K extends keyof WorkTaskDraft>(
    field: K,
    value: WorkTaskDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card engagement-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
      >
        <div className="modal-heading">
          <div>
            <span className="eyebrow">ENGAGEMENT TASK</span>
            <h2 id="task-form-title">{task ? 'Edit task' : 'Create task'}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close task form"
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Task details</h3>
            <div className="form-grid">
              <label>
                <span>Engagement *</span>
                <select
                  value={draft.engagementId}
                  onChange={(event) => {
                    const engagement = engagements.find(
                      (item) => item.id === event.target.value,
                    )
                    setDraft((current) => ({
                      ...current,
                      engagementId: event.target.value,
                      clientId: engagement?.clientId ?? '',
                    }))
                  }}
                  required
                >
                  {engagements.map((engagement) => (
                    <option key={engagement.id} value={engagement.id}>
                      {engagement.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Task title *</span>
                <input
                  value={draft.title}
                  onChange={(event) => update('title', event.target.value)}
                  required
                  placeholder="e.g. Request latest management accounts"
                />
              </label>
              <label>
                <span>Status</span>
                <select
                  value={draft.status}
                  onChange={(event) =>
                    update('status', event.target.value as TaskStatus)
                  }
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Priority</span>
                <select
                  value={draft.priority}
                  onChange={(event) =>
                    update('priority', event.target.value as TaskPriority)
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Assignee</span>
                <input
                  value={draft.assignee}
                  onChange={(event) => update('assignee', event.target.value)}
                  placeholder="Team member"
                />
              </label>
              <label>
                <span>Due date</span>
                <input
                  type="date"
                  value={draft.dueDate}
                  onChange={(event) => update('dueDate', event.target.value)}
                />
              </label>
              <label>
                <span>Completed date</span>
                <input
                  type="date"
                  value={draft.completedDate}
                  onChange={(event) =>
                    update('completedDate', event.target.value)
                  }
                />
              </label>
              <label className="form-grid-full">
                <span>Description</span>
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(event) =>
                    update('description', event.target.value)
                  }
                  placeholder="Task instructions or supporting context"
                />
              </label>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
