import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useDemoSession } from '../context/useDemoSession'
import { navigationItems } from '../data/demo'
import { useWorkspaceInsights } from '../hooks/useWorkspaceInsights'
import { Icon } from './Icon'

type SidebarProps = {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const {
    activeOrganization,
    organizations,
    signOut,
    switchOrganization,
    user,
  } = useDemoSession()
  const [organizationMenuOpen, setOrganizationMenuOpen] = useState(false)
  const { actions } = useWorkspaceInsights()
  const renderBadge = (path: string) => {
    const count = actions.filter(
      (a) => a.to === path && a.severity !== 'info',
    ).length
    return count > 0 ? (
      <span className="nav-badge" aria-hidden="true">
        {count}
      </span>
    ) : null
  }

  return (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-top">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>CapitalFlow</span>
        </div>
        <button
          className="icon-button mobile-close"
          onClick={onCloseMobile}
          aria-label="Close menu"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="org-switcher">
        <button
          onClick={() => setOrganizationMenuOpen(!organizationMenuOpen)}
          aria-expanded={organizationMenuOpen}
          aria-label={`${activeOrganization.name} ${activeOrganization.role}`}
        >
          <span className="org-avatar">{activeOrganization.initials}</span>
          <span className="org-copy">
            <strong>{activeOrganization.name}</strong>
            <small>{activeOrganization.role}</small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
        {organizationMenuOpen && (
          <div className="org-menu">
            <span className="org-menu-label">DEMO WORKSPACE SWITCHER</span>
            {organizations.map((organization) => (
              <button
                key={organization.id}
                className={
                  organization.id === activeOrganization.id ? 'selected' : ''
                }
                onClick={() => {
                  switchOrganization(organization.id)
                  setOrganizationMenuOpen(false)
                }}
                aria-label={`${organization.name} ${organization.role}`}
              >
                <span className="org-avatar">{organization.initials}</span>
                <span>
                  <strong>{organization.name}</strong>
                  <small>{organization.role}</small>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="main-nav" aria-label="Main navigation">
        <span className="nav-label">WORKSPACE</span>
        {navigationItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onCloseMobile}
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
            {renderBadge(item.path)}
          </NavLink>
        ))}
        <span className="nav-label nav-label-secondary">MANAGEMENT</span>
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          <Icon name="settings" size={19} />
          <span>Organisation Settings</span>
        </NavLink>
        <NavLink
          to="/invoices"
          onClick={onCloseMobile}
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          <Icon name="invoice" size={19} />
          <span>Invoicing & Payments</span>
          {renderBadge('/invoices')}
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="profile">
          <span className="avatar">{user.initials}</span>
          <span>
            <strong>{user.name}</strong>
          </span>
        </div>
        <button
          className="signout"
          onClick={signOut}
          aria-label="Sign out demo session"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
