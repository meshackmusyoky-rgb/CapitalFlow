import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClients } from '../context/useClients'
import { useDemoSession } from '../context/useDemoSession'
import { useToast } from '../context/useToast'
import { useCountUp } from '../hooks/useCountUp'
import { usePersistentSet } from '../hooks/usePersistentSet'
import { useWorkspaceInsights } from '../hooks/useWorkspaceInsights'
import {
  formatCompactCurrency,
  greetingFor,
  plural,
  type MetricInsight,
  type Severity,
} from '../utils/insights'
import { stageColors } from '../utils/palette'
import { Gauge, Sparkline } from './charts'
import { Icon } from './Icon'

const toneColor: Record<MetricInsight['tone'], string> = {
  blue: '#14a6b3',
  orange: '#f36f21',
  purple: '#7655c8',
  green: '#23866a',
}

const stageTone: Record<string, string> = {
  Scouting: 'scouting',
  Diagnostic: 'diagnostic',
  'Proposal Prep': 'proposal-prep',
  'Funder Engagement': 'funder-engagement',
  Disbursed: 'disbursed',
  'On Hold': 'on-hold',
  Lost: 'lost',
}

type ActionFilter = 'all' | Severity

function MetricCard({
  metric,
  index,
  currency,
}: {
  metric: MetricInsight
  index: number
  currency: string
}) {
  const animated = useCountUp(metric.value)
  const display =
    metric.format === 'currency'
      ? formatCompactCurrency(animated, currency)
      : Math.round(animated).toLocaleString('en-KE')

  return (
    <Link
      to={metric.to}
      className={`metric-card overview-metric-card overview-accent-${index + 1} metric-live`}
      style={{ '--i': index } as CSSProperties}
    >
      <div className={`metric-icon ${metric.tone}`}>
        <Icon name={metric.icon} />
      </div>
      <Sparkline
        values={metric.trend}
        color={toneColor[metric.tone]}
        label={`${metric.label}: six month trend`}
      />
      <span>{metric.label}</span>
      <strong aria-label={`${metric.label}: ${metric.value}`}>{display}</strong>
      <small>{metric.hint}</small>
    </Link>
  )
}

export function Dashboard() {
  const { activeOrganization, user } = useDemoSession()
  const { clients } = useClients()
  const insights = useWorkspaceInsights()
  const navigate = useNavigate()
  const { notify } = useToast()
  const dismissed = usePersistentSet('capitalflow.dismissed-actions.v1')
  const [now, setNow] = useState(() => new Date())
  const [stageView, setStageView] = useState<'count' | 'value'>('count')
  const [actionFilter, setActionFilter] = useState<ActionFilter>('all')
  const [hoveredStage, setHoveredStage] = useState<string | null>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const currency = activeOrganization.currency ?? 'KES'
  const firstName = user.name.split(' ')[0]
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)
  const timeLabel = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(now)

  const openActions = insights.actions.filter(
    (action) => !dismissed.ids.has(action.id),
  )
  const visibleActions = openActions.filter(
    (action) => actionFilter === 'all' || action.severity === actionFilter,
  )
  const countBySeverity = (severity: Severity) =>
    openActions.filter((action) => action.severity === severity).length

  const stageMax = Math.max(
    1,
    ...insights.stages.map((s) => (stageView === 'count' ? s.count : s.value)),
  )
  const totalInStages = insights.stages.reduce((sum, s) => sum + s.count, 0)
  const recentClients = [...clients]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
  const { readiness } = insights
  const readinessLabel =
    readiness.assessed === 0
      ? 'No completed assessments yet'
      : readiness.average >= 65
        ? 'Strong readiness'
        : readiness.average >= 50
          ? 'Moderate readiness'
          : 'Readiness needs work'

  const dismiss = (id: string, title: string) => {
    dismissed.add([id])
    notify({
      message: `Dismissed: ${title}`,
      tone: 'info',
      action: { label: 'Undo', onClick: () => dismissed.remove(id) },
    })
  }

  return (
    <>
      <div className="page-heading overview-heading">
        <div>
          <span className="eyebrow">
            WORKSPACE OVERVIEW · {dateLabel.toUpperCase()} · {timeLabel}
          </span>
          <h1>{`${greetingFor(now.getHours())}, ${firstName}`}</h1>
          <p>
            Here&apos;s what is happening across{' '}
            <strong>{activeOrganization.name}</strong> today
            {openActions.length > 0
              ? ` — ${plural(openActions.length, 'item')} need your attention.`
              : ' — you are all caught up.'}
          </p>
        </div>
        <Link className="primary-button" to="/clients?action=new">
          <Icon name="plus" size={18} /> Add new client
        </Link>
      </div>

      <section
        className="metrics-grid overview-metrics"
        aria-label="Key metrics"
      >
        {insights.metrics.map((metric, index) => (
          <MetricCard
            key={metric.id}
            metric={metric}
            index={index}
            currency={currency}
          />
        ))}
      </section>

      <div className="dashboard-grid overview-dashboard-grid">
        <section className="card pipeline-card reveal" style={{ '--i': 4 } as CSSProperties}>
          <div className="card-heading">
            <div>
              <h2>Funding pipeline</h2>
              <p>
                {totalInStages === 0
                  ? 'No clients in the pipeline yet'
                  : `${plural(totalInStages, 'client')} across ${
                      insights.stages.filter((s) => s.count > 0).length
                    } stages`}
              </p>
            </div>
            <div className="segmented" role="group" aria-label="Pipeline chart metric">
              <button
                type="button"
                className={stageView === 'count' ? 'active' : ''}
                aria-pressed={stageView === 'count'}
                onClick={() => setStageView('count')}
              >
                Clients
              </button>
              <button
                type="button"
                className={stageView === 'value' ? 'active' : ''}
                aria-pressed={stageView === 'value'}
                onClick={() => setStageView('value')}
              >
                Value
              </button>
            </div>
          </div>
          <div className="pipeline live-pipeline">
            {insights.stages.map(({ stage, count, value }) => {
              const metricValue = stageView === 'count' ? count : value
              return (
                <button
                  type="button"
                  className={`pipeline-row live-stage ${
                    hoveredStage === stage ? 'is-hovered' : ''
                  }`}
                  key={stage}
                  onMouseEnter={() => setHoveredStage(stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(stage)}
                  onBlur={() => setHoveredStage(null)}
                  onClick={() => navigate('/funding-pipeline')}
                  aria-label={`${stage}: ${plural(count, 'client')}, ${formatCompactCurrency(value, currency)}`}
                >
                  <div>
                    <span>{stage}</span>
                    <strong>
                      {stageView === 'count'
                        ? count
                        : formatCompactCurrency(value, currency)}
                    </strong>
                  </div>
                  <div className="progress-track">
                    <span
                      className={`stage-bar ${stageTone[stage]}`}
                      style={{
                        width: `${(metricValue / stageMax) * 100}%`,
                        background: stageColors[stage],
                      }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section className="card readiness-card reveal" style={{ '--i': 5 } as CSSProperties}>
          <div className="card-heading">
            <div>
              <h2>Readiness overview</h2>
              <p>Latest client assessments</p>
            </div>
            <Link className="text-button" to="/assessments">
              Assessments <Icon name="arrow" size={15} />
            </Link>
          </div>
          <div className="readiness-score">
            <Gauge
              value={readiness.average}
              color={readiness.average >= 65 ? '#23866a' : readiness.average >= 50 ? '#14a6b3' : '#f36f21'}
            />
            <div>
              <strong>{readinessLabel}</strong>
              <p>
                {readiness.assessed === 0
                  ? 'Complete an SME assessment to see the average fundability score.'
                  : `Average score of ${plural(readiness.assessed, 'completed assessment')}`}
              </p>
            </div>
          </div>
          <div className="readiness-list">
            {[
              ['High readiness', readiness.high, 'good'],
              ['Needs attention', readiness.attention, 'warn'],
              ['Not ready', readiness.notReady, 'bad'],
            ].map(([label, value, tone]) => (
              <div key={label}>
                <span className={`dot ${tone}`}>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="card clients-card reveal" style={{ '--i': 6 } as CSSProperties}>
          <div className="card-heading">
            <div>
              <h2>Recent clients</h2>
              <p>Most recently registered profiles</p>
            </div>
            <Link className="text-button" to="/clients">
              View clients <Icon name="arrow" size={15} />
            </Link>
          </div>
          <div className="client-table">
            <div className="table-head">
              <span>CLIENT</span>
              <span>SECTOR</span>
              <span>STATUS</span>
              <span>UPDATED</span>
            </div>
            {recentClients.length === 0 && (
              <p className="dash-empty">
                No clients yet. <Link to="/clients?action=new">Register your first client</Link> to
                start the funding journey.
              </p>
            )}
            {recentClients.map((client) => (
              <Link
                className="table-row table-row-link"
                key={client.id}
                to={`/clients?q=${encodeURIComponent(client.name)}`}
              >
                <span className="client-name">
                  <span className="client-avatar">{client.initials}</span>
                  <strong>{client.name}</strong>
                </span>
                <span>{client.sector}</span>
                <span>
                  <small className={`status ${client.status.toLowerCase()}`}>
                    {client.status}
                  </small>
                </span>
                <span>{client.updatedAt}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="card actions-card reveal" style={{ '--i': 7 } as CSSProperties}>
          <div className="card-heading">
            <div>
              <h2>Priority actions</h2>
              <p>Generated live from your pipeline, documents, invoices and tasks</p>
            </div>
          </div>
          <div className="chip-row" role="group" aria-label="Filter priority actions">
            {(
              [
                ['all', 'All', openActions.length],
                ['critical', 'Critical', countBySeverity('critical')],
                ['warning', 'Soon', countBySeverity('warning')],
                ['info', 'FYI', countBySeverity('info')],
              ] as const
            ).map(([value, label, count]) => (
              <button
                type="button"
                key={value}
                className={`chip ${actionFilter === value ? 'active' : ''}`}
                aria-pressed={actionFilter === value}
                onClick={() => setActionFilter(value)}
              >
                {label} <b>{count}</b>
              </button>
            ))}
          </div>
          <div className="action-list live-actions">
            {visibleActions.length === 0 && (
              <p className="dash-empty">
                {openActions.length === 0
                  ? 'Nothing needs attention right now.'
                  : 'No items in this category.'}
              </p>
            )}
            {visibleActions.slice(0, 6).map((action) => (
              <div className={`live-action sev-${action.severity}`} key={action.id}>
                <span className="action-icon">
                  <Icon name={action.icon} size={18} />
                </span>
                <span>
                  <strong>{action.title}</strong>
                  <small>{action.detail}</small>
                </span>
                <button type="button" onClick={() => navigate(action.to)}>
                  Open
                </button>
                <button
                  type="button"
                  className="action-dismiss"
                  aria-label={`Dismiss ${action.title}`}
                  onClick={() => dismiss(action.id, action.title)}
                >
                  ×
                </button>
              </div>
            ))}
            {visibleActions.length > 6 && (
              <p className="dash-more">
                +{visibleActions.length - 6} more — open the notification bell to see all.
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
