import { useState, type FormEvent } from 'react'
import { useDemoSession } from '../../context/useDemoSession'
import { Icon } from '../Icon'

const SETTINGS_KEY = 'capitalflow.organizationSettings.v1'

type RegionalPreferences = {
  country: string
  currency: string
  timeZone: string
  locale: string
}

type NotificationPreferences = {
  taskReminders: boolean
  documentExpiry: boolean
  pipelineFollowUps: boolean
  weeklyDigest: boolean
}

type SavedSettings = {
  regionalByOrganization: Record<string, RegionalPreferences>
  notificationsByOrganization: Record<string, NotificationPreferences>
}

const defaultRegional: RegionalPreferences = {
  country: 'Kenya',
  currency: 'KES',
  timeZone: 'Africa/Nairobi',
  locale: 'en-KE',
}

const defaultNotifications: NotificationPreferences = {
  taskReminders: true,
  documentExpiry: true,
  pipelineFollowUps: true,
  weeklyDigest: false,
}

function readSettings(): SavedSettings {
  try {
    const stored = window.localStorage.getItem(SETTINGS_KEY)
    if (stored) {
      return JSON.parse(stored) as SavedSettings
    }
  } catch {
    // Keep defaults if settings cannot be read.
  }
  return { regionalByOrganization: {}, notificationsByOrganization: {} }
}

export function OrganisationSettings() {
  const {
    activeOrganization,
    updateOrganization,
  } = useDemoSession()
  const [savedSettings, setSavedSettings] = useState<SavedSettings>(readSettings)
  const [organizationDraft, setOrganizationDraft] = useState({
    name: activeOrganization.name,
    initials: activeOrganization.initials,
    role: activeOrganization.role,
    email: activeOrganization.email ?? '',
    phone: activeOrganization.phone ?? '',
    website: activeOrganization.website ?? '',
    address: activeOrganization.address ?? '',
  })
  const [regional, setRegional] = useState<RegionalPreferences>(() => ({
    ...defaultRegional,
    ...(activeOrganization.country ? { country: activeOrganization.country } : {}),
    ...(activeOrganization.currency ? { currency: activeOrganization.currency } : {}),
    ...(activeOrganization.timeZone ? { timeZone: activeOrganization.timeZone } : {}),
    ...(activeOrganization.locale ? { locale: activeOrganization.locale } : {}),
    ...savedSettings.regionalByOrganization[activeOrganization.id],
  }))
  const [notifications, setNotifications] =
    useState<NotificationPreferences>(() => ({
      ...defaultNotifications,
      ...savedSettings.notificationsByOrganization[activeOrganization.id],
    }))
  const [activeTab, setActiveTab] = useState<
    'organisation' | 'regional' | 'notifications' | 'data'
  >('organisation')
  const [message, setMessage] = useState('')

  const persistSettings = (next: SavedSettings) => {
    setSavedSettings(next)
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  }

  const saveOrganization = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const initials =
      organizationDraft.initials.trim() ||
      organizationDraft.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('')
    updateOrganization(activeOrganization.id, {
      ...organizationDraft,
      initials,
      country: regional.country,
      currency: regional.currency,
      timeZone: regional.timeZone,
      locale: regional.locale,
    })
    setMessage('Organization profile saved.')
  }

  const saveRegional = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    persistSettings({
      ...savedSettings,
      regionalByOrganization: {
        ...savedSettings.regionalByOrganization,
        [activeOrganization.id]: regional,
      },
    })
    updateOrganization(activeOrganization.id, regional)
    setMessage('Regional and format preferences saved.')
  }

  const saveNotifications = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    persistSettings({
      ...savedSettings,
      notificationsByOrganization: {
        ...savedSettings.notificationsByOrganization,
        [activeOrganization.id]: notifications,
      },
    })
    setMessage('Notification preferences saved.')
  }

  const clearDemoData = () => {
    if (!window.confirm(
      'Clear CapitalFlow browser-local application data? This will remove module records stored in this browser.',
    )) return
    const keys = [
      'capitalflow.clients.v1',
      'capitalflow.assessments.v1',
      'capitalflow.funders.v1',
      'capitalflow.funderProducts.v1',
      'capitalflow.opportunities.v1',
      'capitalflow.new-business.v1',
      'capitalflow.proposals.v1',
      'capitalflow.fundingPipeline.v1',
      'capitalflow.applications.v1',
      'capitalflow.documents.v1',
      'capitalflow.documentChecklist.v1',
      'capitalflow.engagements.v1',
      'capitalflow.tasks.v1',
      'capitalflow.invoices.v1',
    ]
    keys.forEach((key) => window.localStorage.removeItem(key))
    setMessage('Browser-local module data cleared. Reload the app to restore demo records.')
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">WORKSPACE ADMINISTRATION</span>
          <h1>Organisation Settings</h1>
          <p>Manage the profile and preferences for {activeOrganization.name}.</p>
        </div>
        <span className="settings-org-badge">
          <span>{activeOrganization.initials}</span>
          {activeOrganization.name}
        </span>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Organisation settings sections">
          {([
            ['organisation', 'Organization profile'],
            ['regional', 'Regional & formats'],
            ['notifications', 'Notifications'],
            ['data', 'Data & storage'],
          ] as const).map(([id, label]) => (
            <button
              type="button"
              key={id}
              className={activeTab === id ? 'active' : ''}
              onClick={() => {
                setActiveTab(id)
                setMessage('')
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <section className="card settings-panel">
          {message && <p className="settings-message" role="status">{message}</p>}

          {activeTab === 'organisation' && (
            <form onSubmit={saveOrganization}>
              <div className="settings-section-heading">
                <div>
                  <h2>Organization profile</h2>
                  <p>Identity and contact information shown across the workspace.</p>
                </div>
              </div>
              <div className="settings-form-grid">
                <label>
                  <span>Organization name *</span>
                  <input
                    value={organizationDraft.name}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, name: event.target.value }))}
                    required
                  />
                </label>
                <label>
                  <span>Initials</span>
                  <input
                    value={organizationDraft.initials}
                    maxLength={4}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, initials: event.target.value.toUpperCase() }))}
                  />
                </label>
                <label>
                  <span>Workspace role</span>
                  <input
                    value={organizationDraft.role}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, role: event.target.value }))}
                  />
                </label>
                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={organizationDraft.email}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, email: event.target.value }))}
                  />
                </label>
                <label>
                  <span>Phone</span>
                  <input
                    value={organizationDraft.phone}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, phone: event.target.value }))}
                  />
                </label>
                <label>
                  <span>Website</span>
                  <input
                    value={organizationDraft.website}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, website: event.target.value }))}
                    placeholder="https://"
                  />
                </label>
                <label className="settings-grid-full">
                  <span>Address</span>
                  <textarea
                    rows={3}
                    value={organizationDraft.address}
                    onChange={(event) => setOrganizationDraft((current) => ({ ...current, address: event.target.value }))}
                  />
                </label>
              </div>
              <div className="settings-actions">
                <button type="submit" className="primary-button">Save profile</button>
              </div>
            </form>
          )}

          {activeTab === 'regional' && (
            <form onSubmit={saveRegional}>
              <div className="settings-section-heading">
                <div>
                  <h2>Regional & formats</h2>
                  <p>Set the workspace country, currency, timezone and display locale.</p>
                </div>
              </div>
              <div className="settings-form-grid">
                <label>
                  <span>Country</span>
                  <input value={regional.country} onChange={(event) => setRegional((current) => ({ ...current, country: event.target.value }))} />
                </label>
                <label>
                  <span>Currency</span>
                  <select value={regional.currency} onChange={(event) => setRegional((current) => ({ ...current, currency: event.target.value }))}>
                    <option>KES</option>
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                  </select>
                </label>
                <label>
                  <span>Timezone</span>
                  <select value={regional.timeZone} onChange={(event) => setRegional((current) => ({ ...current, timeZone: event.target.value }))}>
                    <option>Africa/Nairobi</option>
                    <option>UTC</option>
                    <option>Europe/London</option>
                  </select>
                </label>
                <label>
                  <span>Locale</span>
                  <select value={regional.locale} onChange={(event) => setRegional((current) => ({ ...current, locale: event.target.value }))}>
                    <option>en-KE</option>
                    <option>en-US</option>
                    <option>en-GB</option>
                  </select>
                </label>
              </div>
              <div className="settings-actions">
                <button type="submit" className="primary-button">Save preferences</button>
              </div>
            </form>
          )}

          {activeTab === 'notifications' && (
            <form onSubmit={saveNotifications}>
              <div className="settings-section-heading">
                <div>
                  <h2>Notifications</h2>
                  <p>Choose demo notification preferences for this organization.</p>
                </div>
              </div>
              <div className="settings-toggle-list">
                {([
                  ['taskReminders', 'Task reminders', 'Alert for tasks assigned or approaching their due date.'],
                  ['documentExpiry', 'Document expiry alerts', 'Notify when documents need re-verification or are approaching expiry.'],
                  ['pipelineFollowUps', 'Pipeline follow-ups', 'Highlight overdue funding pipeline actions.'],
                  ['weeklyDigest', 'Weekly workspace digest', 'Summarize workspace activity once per week.'],
                ] as const).map(([key, title, description]) => (
                  <label key={key}>
                    <span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                    <input
                      type="checkbox"
                      checked={notifications[key]}
                      onChange={(event) => setNotifications((current) => ({ ...current, [key]: event.target.checked }))}
                    />
                  </label>
                ))}
              </div>
              <div className="settings-actions">
                <button type="submit" className="primary-button">Save notifications</button>
              </div>
            </form>
          )}

          {activeTab === 'data' && (
            <>
              <div className="settings-section-heading">
                <div>
                  <h2>Data & storage</h2>
                  <p>CapitalFlow demo data is stored in this browser.</p>
                </div>
              </div>
              <div className="settings-data-card">
                <span className="settings-data-icon"><Icon name="document" size={22} /></span>
                <div>
                  <strong>Browser-local workspace data</strong>
                  <p>Module records and preferences remain on this device and are not synchronized to a server.</p>
                </div>
              </div>
              <div className="settings-danger-zone">
                <div>
                  <strong>Clear module data</strong>
                  <p>Remove browser-local client, proposal, pipeline, document and engagement records for all organizations.</p>
                </div>
                <button type="button" className="danger-button" onClick={clearDemoData}>
                  Clear browser data
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}

export function OrganisationSettingsRoute() {
  const { activeOrganization } = useDemoSession()
  return <OrganisationSettings key={activeOrganization.id} />
}
