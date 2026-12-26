import { useDemoSession } from '../context/useDemoSession'
import { Icon } from './Icon'
import { NotificationCenter } from './NotificationCenter'

type TopbarProps = {
  onOpenMobile: () => void
  onOpenSearch: () => void
}

const isApple =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function Topbar({ onOpenMobile, onOpenSearch }: TopbarProps) {
  const { user } = useDemoSession()

  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        onClick={onOpenMobile}
        aria-label="Open menu"
      >
        <Icon name="menu" />
      </button>
      <button
        type="button"
        className="topbar-search topbar-search-button"
        onClick={onOpenSearch}
        aria-label="Search workspace"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Icon name="search" size={18} />
        <span>Search clients, funding pipeline...</span>
        <kbd>{isApple ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
      <div className="topbar-actions">
        <NotificationCenter />
        <div className="topbar-user">
          <span className="avatar">{user.initials}</span>
          <span>
            <strong>{user.name}</strong>
          </span>
        </div>
      </div>
    </header>
  )
}
