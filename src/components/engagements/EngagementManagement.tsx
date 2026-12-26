import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useClients } from '../../context/useClients'
import { useEngagements } from '../../context/useEngagements'
import type {
  Engagement,
  EngagementDraft,
  EngagementStatus,
  WorkTask,
  WorkTaskDraft,
} from '../../types/models'
import { Icon } from '../Icon'
import { EngagementForm } from './EngagementForm'
import { TaskForm } from './TaskForm'

type View = 'engagements' | 'tasks'
type EngagementFormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; engagement: Engagement }
type TaskFormMode =
  | { type: 'closed' }
  | { type: 'create'; engagementId?: string }
  | { type: 'edit'; task: WorkTask }

function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

export function EngagementManagement() {
  const { clients } = useClients()
  const {
    engagements,
    tasks,
    createEngagement,
    updateEngagement,
    deleteEngagement,
    createTask,
    updateTask,
    deleteTask,
  } = useEngagements()
  const [view, setView] = useState<View>('engagements')
  const [query, setQuery] = useSeededQuery()
  const [engagementStatus, setEngagementStatus] =
    useState<'All' | EngagementStatus>('All')
  const [taskStatus, setTaskStatus] = useState<'All' | WorkTask['status']>('All')
  const [engagementForm, setEngagementForm] =
    useState<EngagementFormMode>({ type: 'closed' })
  const [taskForm, setTaskForm] = useState<TaskFormMode>({ type: 'closed' })

  const visibleEngagements = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return engagements.filter((engagement) => {
      const client = clients.find((item) => item.id === engagement.clientId)
      return (
        (engagementStatus === 'All' ||
          engagement.status === engagementStatus) &&
        (!normalized ||
          [
            engagement.engagementNumber,
            engagement.title,
            engagement.type,
            engagement.status,
            engagement.lead,
            client?.name ?? '',
          ].some((value) => value.toLowerCase().includes(normalized)))
      )
    })
  }, [clients, engagementStatus, engagements, query])

  const visibleTasks = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return tasks.filter((task) => {
      const client = clients.find((item) => item.id === task.clientId)
      const engagement = engagements.find((item) => item.id === task.engagementId)
      return (
        (taskStatus === 'All' || task.status === taskStatus) &&
        (!normalized ||
          [
            task.title,
            task.description,
            task.assignee,
            task.priority,
            task.status,
            client?.name ?? '',
            engagement?.title ?? '',
          ].some((value) => value.toLowerCase().includes(normalized)))
      )
    })
  }, [clients, engagements, query, taskStatus, tasks])

  const activeEngagementCount = engagements.filter(
    (engagement) => engagement.status === 'Active',
  ).length
  const openTaskCount = tasks.filter(
    (task) => task.status !== 'Completed' && task.status !== 'Cancelled',
  ).length

  const submitEngagement = (draft: EngagementDraft) => {
    if (engagementForm.type === 'edit') {
      updateEngagement(engagementForm.engagement.id, draft)
    } else {
      createEngagement(draft)
    }
    setEngagementForm({ type: 'closed' })
  }

  const submitTask = (draft: WorkTaskDraft) => {
    if (taskForm.type === 'edit') {
      updateTask(taskForm.task.id, draft)
    } else {
      createTask(draft)
    }
    setTaskForm({ type: 'closed' })
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">CLIENT DELIVERY</span>
          <h1>Engagements & Tasks</h1>
          <p>Manage client engagements and the actions needed to deliver them.</p>
        </div>
        {view === 'engagements' ? (
          <button
            type="button"
            className="primary-button"
            onClick={() => setEngagementForm({ type: 'create' })}
            disabled={clients.length === 0}
          >
            <Icon name="plus" size={18} /> Create engagement
          </button>
        ) : (
          <button
            type="button"
            className="primary-button"
            onClick={() => setTaskForm({ type: 'create' })}
            disabled={engagements.length === 0}
          >
            <Icon name="plus" size={18} /> Create task
          </button>
        )}
      </div>

      {clients.length === 0 && (
        <p className="engagement-prerequisite">
          Add a client in <Link to="/clients">Client Management</Link> before
          creating an engagement.
        </p>
      )}

      <div className="engagement-view-tabs" role="tablist" aria-label="Engagement views">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'engagements'}
          className={view === 'engagements' ? 'active' : ''}
          onClick={() => setView('engagements')}
        >
          Engagements <span>{engagements.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'tasks'}
          className={view === 'tasks' ? 'active' : ''}
          onClick={() => setView('tasks')}
        >
          Tasks <span>{tasks.length}</span>
        </button>
      </div>

      <section className="client-summary assessment-summary engagement-summary">
        <div>
          <span>Engagements</span>
          <strong>{engagements.length}</strong>
        </div>
        <div>
          <span>Active engagements</span>
          <strong>{activeEngagementCount}</strong>
        </div>
        <div>
          <span>Open tasks</span>
          <strong>{openTaskCount}</strong>
        </div>
        <div>
          <span>Completed tasks</span>
          <strong>{tasks.filter((task) => task.status === 'Completed').length}</strong>
        </div>
      </section>

      <section className="card engagement-panel">
        <div className="engagement-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label={view === 'engagements' ? 'Search engagements' : 'Search tasks'}
              placeholder={
                view === 'engagements'
                  ? 'Search engagement, client or lead...'
                  : 'Search task, client, engagement or assignee...'
              }
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          {view === 'engagements' ? (
            <select
              aria-label="Engagement status filter"
              value={engagementStatus}
              onChange={(event) =>
                setEngagementStatus(
                  event.target.value as 'All' | EngagementStatus,
                )
              }
            >
              <option value="All">All statuses</option>
              {(['Planning', 'Active', 'On hold', 'Completed', 'Cancelled'] as EngagementStatus[]).map(
                (status) => <option key={status}>{status}</option>,
              )}
            </select>
          ) : (
            <select
              aria-label="Task status filter"
              value={taskStatus}
              onChange={(event) =>
                setTaskStatus(event.target.value as 'All' | WorkTask['status'])
              }
            >
              <option value="All">All statuses</option>
              {(['Not started', 'In progress', 'Waiting', 'Completed', 'Cancelled'] as WorkTask['status'][]).map(
                (status) => <option key={status}>{status}</option>,
              )}
            </select>
          )}
        </div>

        {view === 'engagements' ? (
          <div className="engagement-card-grid">
            {visibleEngagements.length === 0 ? (
              <div className="engagement-empty">
                No engagements match the current view.
              </div>
            ) : (
              visibleEngagements.map((engagement) => {
                const client = clients.find((item) => item.id === engagement.clientId)
                const engagementTasks = tasks.filter(
                  (task) => task.engagementId === engagement.id,
                )
                const completedTasks = engagementTasks.filter(
                  (task) => task.status === 'Completed',
                ).length
                return (
                  <article className="engagement-card" key={engagement.id}>
                    <div className="engagement-card-heading">
                      <div>
                        <span>{engagement.engagementNumber}</span>
                        <h2>{engagement.title}</h2>
                        <p>{client?.name ?? 'Client not in register'}</p>
                      </div>
                      <span className={`engagement-status ${engagement.status.toLowerCase().replaceAll(' ', '-')}`}>
                        {engagement.status}
                      </span>
                    </div>
                    <div className="engagement-card-meta">
                      <span><small>Type</small><strong>{engagement.type}</strong></span>
                      <span><small>Lead</small><strong>{engagement.lead || 'Unassigned'}</strong></span>
                      <span><small>Target</small><strong>{formatDate(engagement.targetDate)}</strong></span>
                      <span><small>Tasks</small><strong>{completedTasks}/{engagementTasks.length} complete</strong></span>
                    </div>
                    {engagement.description && (
                      <p className="engagement-card-description">{engagement.description}</p>
                    )}
                    <div className="engagement-card-actions">
                      <button type="button" className="secondary-button" onClick={() => setTaskForm({ type: 'create', engagementId: engagement.id })}>
                        Add task
                      </button>
                      <button type="button" className="secondary-button" onClick={() => setEngagementForm({ type: 'edit', engagement })}>
                        Edit
                      </button>
                      <button type="button" className="danger-button" onClick={() => {
                        if (window.confirm(`Delete ${engagement.title}? Associated tasks will also be deleted.`)) deleteEngagement(engagement.id)
                      }}>
                        Delete
                      </button>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        ) : (
          <div className="task-table-scroll" role="region" aria-label="Engagement tasks" tabIndex={0}>
            <table className="task-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Engagement</th>
                  <th>Client</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assignee</th>
                  <th>Due date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.length === 0 ? (
                  <tr><td className="task-empty" colSpan={8}>No tasks match the current view.</td></tr>
                ) : visibleTasks.map((task) => {
                  const engagement = engagements.find((item) => item.id === task.engagementId)
                  const client = clients.find((item) => item.id === task.clientId)
                  return (
                    <tr key={task.id}>
                      <td><strong>{task.title}</strong><small>{task.description}</small></td>
                      <td>{engagement?.title ?? '—'}</td>
                      <td>{client?.name ?? '—'}</td>
                      <td>
                        <select
                          aria-label={`Update ${task.title} status`}
                          value={task.status}
                          onChange={(event) => updateTask(task.id, { ...task, status: event.target.value as WorkTask['status'] })}
                        >
                          {(['Not started', 'In progress', 'Waiting', 'Completed', 'Cancelled'] as WorkTask['status'][]).map((status) => (
                            <option key={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td><span className={`task-priority ${task.priority.toLowerCase()}`}>{task.priority}</span></td>
                      <td>{task.assignee || '—'}</td>
                      <td>{formatDate(task.dueDate)}</td>
                      <td>
                        <div className="task-row-actions">
                          <button type="button" className="secondary-button" onClick={() => setTaskForm({ type: 'edit', task })}>Edit</button>
                          <button type="button" className="danger-button" onClick={() => {
                            if (window.confirm(`Delete task ${task.title}?`)) deleteTask(task.id)
                          }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {engagementForm.type !== 'closed' && (
        <EngagementForm
          engagement={engagementForm.type === 'edit' ? engagementForm.engagement : undefined}
          clients={clients}
          onCancel={() => setEngagementForm({ type: 'closed' })}
          onSubmit={submitEngagement}
        />
      )}
      {taskForm.type !== 'closed' && (
        <TaskForm
          task={taskForm.type === 'edit' ? taskForm.task : undefined}
          engagements={engagements}
          defaultEngagementId={taskForm.type === 'create' ? taskForm.engagementId : undefined}
          onCancel={() => setTaskForm({ type: 'closed' })}
          onSubmit={submitTask}
        />
      )}
    </>
  )
}
