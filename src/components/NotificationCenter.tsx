import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePersistentSet } from '../hooks/usePersistentSet'
import { useWorkspaceInsights } from '../hooks/useWorkspaceInsights'
import { Icon } from './Icon'

export function NotificationCenter() {
  const { actions } = useWorkspaceInsights()
  const read = usePersistentSet('capitalflow.read-alerts.v1')
  const dismissed = usePersistentSet('capitalflow.dismissed-actions.v1')
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const alerts = actions.filter((action) => !dismissed.ids.has(action.id))
  const unread = alerts.filter((alert) => !read.ids.has(alert.id))

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="notification-center" ref={rootRef}>
      <button
        className="icon-button notification"
        aria-label="Notifications"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="bell" />
        {unread.length > 0 && (
          <span className="notification-count" key={unread.length}>
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>
      {open && (
        <div className="notification-panel" role="dialog" aria-label="Notifications">
          <div className="notification-head">
            <div>
              <strong>Notifications</strong>
              <small>
                {unread.length === 0 ? 'You are all caught up' : `${unread.length} unread`}
              </small>
            </div>
            <button
              type="button"
              className="text-button"
              disabled={unread.length === 0}
              onClick={() => read.add(alerts.map((alert) => alert.id))}
            >
              Mark all read
            </button>
          </div>
          <div className="notification-list">
            {alerts.length === 0 && (
              <p className="dash-empty">Nothing needs attention right now.</p>
            )}
            {alerts.map((alert) => (
              <button
                type="button"
                key={alert.id}
                className={`notification-item sev-${alert.severity} ${
                  read.ids.has(alert.id) ? 'is-read' : ''
                }`}
                onClick={() => {
                  read.add([alert.id])
                  setOpen(false)
                  navigate(alert.to)
                }}
              >
                <span className="action-icon">
                  <Icon name={alert.icon} size={16} />
                </span>
                <span>
                  <strong>{alert.title}</strong>
                  <small>{alert.detail}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
