import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App'
import { ClientProvider } from './context/ClientProvider'
import { AssessmentProvider } from './context/AssessmentProvider'
import { DemoSessionProvider } from './context/DemoSessionProvider'
import { FunderProvider } from './context/FunderProvider'
import { OpportunityProvider } from './context/OpportunityProvider'
import { NewBusinessProvider } from './context/NewBusinessProvider'
import { ProposalProvider } from './context/ProposalProvider'
import { FundingPipelineProvider } from './context/FundingPipelineProvider'
import { DocumentProvider } from './context/DocumentProvider'
import { EngagementProvider } from './context/EngagementProvider'
import { InvoiceProvider } from './context/InvoiceProvider'
import {
  computeInsights,
  daysBetween,
  formatCompactCurrency,
  greetingFor,
  assessmentSummary,
  clientSummary,
  pipelineSummary,
  type InsightInput,
} from './utils/insights'
import type { Client, FundingPipelineRecord } from './types/models'

function renderApp(initialEntry = '/overview') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <DemoSessionProvider initialAuthenticated>
        <ClientProvider>
          <InvoiceProvider>
            <EngagementProvider>
            <DocumentProvider>
              <AssessmentProvider>
                <FunderProvider>
                  <OpportunityProvider>
                    <NewBusinessProvider>
                      <ProposalProvider>
                        <FundingPipelineProvider>
                          <AppRoutes />
                        </FundingPipelineProvider>
                      </ProposalProvider>
                    </NewBusinessProvider>
                  </OpportunityProvider>
                </FunderProvider>
              </AssessmentProvider>
            </DocumentProvider>
            </EngagementProvider>
          </InvoiceProvider>
        </ClientProvider>
      </DemoSessionProvider>
    </MemoryRouter>,
  )
}


const client = (id: string, name: string): Client => ({
  id,
  organizationId: 'o',
  clientNumber: `CF-${id}`,
  name,
  initials: name.slice(0, 2),
  sector: 'Agriculture',
  status: 'Active',
  updatedAt: 'Today',
  registrationNumber: '',
  location: '',
  description: '',
  contactName: '',
  email: '',
  phone: '',
  fundingAmount: 0,
  fundingPurpose: '',
  instrument: '',
  createdAt: '2026-12-10',
})

const record = (
  id: string,
  clientId: string,
  patch: Partial<FundingPipelineRecord>,
): FundingPipelineRecord => ({
  id,
  organizationId: 'o',
  clientId,
  clientTier: '',
  stage: 'Scouting',
  dateOnboarded: '2026-12-01',
  fundingNeed: 1_000_000,
  fundabilityScore: null,
  nextAction: 'Call funder',
  nextActionDate: '',
  notes: '',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
  ...patch,
})

const emptyInput: InsightInput = {
  today: '2026-12-20',
  clients: [],
  assessments: [],
  records: [],
  funders: [],
  opportunities: [],
  newBusiness: [],
  proposals: [],
  documents: [],
  invoices: [],
  engagements: [],
  tasks: [],
}

describe('workspace insights', () => {
  it('formats and measures dates and currency', () => {
    expect(daysBetween('2026-12-20', '2026-12-25')).toBe(5)
    expect(daysBetween('2026-12-20', '2026-12-18')).toBe(-2)
    expect(formatCompactCurrency(18_400_000)).toBe('KES 18.4M')
    expect(formatCompactCurrency(250_000)).toBe('KES 250K')
    expect(greetingFor(8)).toBe('Good morning')
    expect(greetingFor(11)).toBe('Good morning')
    expect(greetingFor(12)).toBe('Good afternoon')
    expect(greetingFor(15)).toBe('Good afternoon')
    expect(greetingFor(16)).toBe('Good evening')
    expect(greetingFor(20)).toBe('Good evening')
  })

  it('derives metrics, stage totals and ranked priority actions from live records', () => {
    const insights = computeInsights({
      ...emptyInput,
      clients: [client('a', 'Alpha Farms'), client('b', 'Beta Foods')],
      records: [
        record('r1', 'a', {
          stage: 'Funder Engagement',
          nextActionDate: '2026-12-18',
        }),
        record('r2', 'b', { stage: 'Disbursed', fundingNeed: 4_000_000 }),
      ],
    })

    expect(insights.metrics.find((m) => m.id === 'clients')?.value).toBe(2)
    // Every client with a pipeline record counts, matching the Funding Pipeline page.
    expect(insights.metrics.find((m) => m.id === 'pipeline')?.value).toBe(2)
    expect(insights.metrics.find((m) => m.id === 'secured')?.value).toBe(4_000_000)
    expect(
      insights.stages.find((s) => s.stage === 'Disbursed'),
    ).toMatchObject({ count: 1, value: 4_000_000 })
    expect(insights.actions).toHaveLength(1)
    expect(insights.actions[0]).toMatchObject({
      severity: 'critical',
      title: 'Follow-up 2 days overdue',
    })
    expect(insights.search.map((item) => item.title)).toContain('Alpha Farms')
  })

  it('returns calm empty states for a workspace with no data', () => {
    const insights = computeInsights(emptyInput)
    expect(insights.actions).toEqual([])
    expect(insights.readiness.assessed).toBe(0)
    expect(insights.metrics.every((metric) => metric.value === 0)).toBe(true)
  })
})

describe('live dashboard', () => {
  it('shows real pipeline stages and a time-aware greeting', () => {
    renderApp('/overview')
    expect(
      screen.getByRole('button', { name: /^Funder Engagement: 1 client/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('group', { name: 'Filter priority actions' }),
    ).toBeInTheDocument()
  })

  it('switches the pipeline chart between clients and value', async () => {
    const user = userEvent.setup()
    renderApp('/overview')
    const toggle = screen.getByRole('group', { name: 'Pipeline chart metric' })
    await user.click(within(toggle).getByRole('button', { name: 'Value' }))
    expect(within(toggle).getByRole('button', { name: 'Value' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('command palette', () => {
  it('opens with Ctrl+K, finds a client and opens its register search', async () => {
    const user = userEvent.setup()
    renderApp('/overview')

    await user.keyboard('{Control>}k{/Control}')
    const dialog = screen.getByRole('dialog', { name: 'Search workspace' })
    await user.type(within(dialog).getByRole('combobox'), 'kijani')
    expect(
      within(dialog).getByRole('option', { name: /Kijani Foods Ltd/ }),
    ).toBeInTheDocument()

    await user.keyboard('{Enter}')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Client Management' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Search clients' })).toHaveValue(
      'Kijani Foods Ltd',
    )
    expect(screen.queryByRole('dialog', { name: 'Search workspace' })).toBeNull()
  })

  it('opens from the top bar and closes with Escape', async () => {
    const user = userEvent.setup()
    renderApp('/overview')
    await user.click(screen.getByRole('button', { name: 'Search workspace' }))
    expect(screen.getByRole('dialog', { name: 'Search workspace' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Search workspace' })).toBeNull()
  })
})

describe('notification centre', () => {
  it('opens a panel and closes on Escape', async () => {
    const user = userEvent.setup()
    renderApp('/overview')
    await user.click(screen.getByRole('button', { name: 'Notifications' }))
    expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).toBeNull()
  })
})

describe('pipeline board', () => {
  it('moves a client between stages and offers undo', async () => {
    const user = userEvent.setup()
    renderApp('/funding-pipeline')

    await user.click(
      within(screen.getByRole('group', { name: 'Pipeline view' })).getByRole(
        'button',
        { name: 'Board' },
      ),
    )
    const board = screen.getByRole('region', { name: 'Funding pipeline board' })
    const engagement = within(board).getByRole('region', {
      name: 'Funder Engagement column',
    })
    await user.selectOptions(
      within(engagement).getByRole('combobox', {
        name: 'Move Kijani Foods Ltd to another stage',
      }),
      'Disbursed',
    )

    const disbursed = within(board).getByRole('region', { name: 'Disbursed column' })
    expect(within(disbursed).getByText('Kijani Foods Ltd')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Kijani Foods Ltd moved to Disbursed',
    )

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(
      within(
        within(board).getByRole('region', { name: 'Funder Engagement column' }),
      ).getByText('Kijani Foods Ltd'),
    ).toBeInTheDocument()
  })

  it('remembers the chosen view', async () => {
    const user = userEvent.setup()
    const first = renderApp('/funding-pipeline')
    await user.click(screen.getByRole('button', { name: 'Board' }))
    first.unmount()
    renderApp('/funding-pipeline')
    expect(
      screen.getByRole('region', { name: 'Funding pipeline board' }),
    ).toBeInTheDocument()
  })
})

const metricValue = (label: string) => {
  const element = screen.getByLabelText(new RegExp(`^${label}: \\d`))
  return Number(element.getAttribute('aria-label')?.split(': ')[1])
}
const summaryValue = (region: string, label: string) => {
  const container = screen.getByRole('region', { name: region })
  const cell = within(container).getByText(label).closest('div')
  return Number(within(cell as HTMLElement).getByText(/^\d+/).textContent)
}

describe('dashboard figures match the rest of the app', () => {
  it('shares one formula for totals', () => {
    const clients = [client('a', 'A'), { ...client('b', 'B'), status: 'Lead' as const }]
    expect(clientSummary(clients)).toEqual({ total: 2, active: 1, assessing: 0 })
    const records = [
      record('r1', 'a', { stage: 'On Hold', nextActionDate: '2026-12-01' }),
      record('r2', 'b', { stage: 'Lost', nextActionDate: '2026-12-01' }),
      record('r3', 'b', { stage: 'Scouting', nextActionDate: '2026-12-25' }),
    ]
    expect(pipelineSummary(records, '2026-12-20')).toMatchObject({
      total: 3,
      active: 1,
      dueActions: 1,
    })
  })

  it('averages only completed assessments', () => {
    const base = { status: 'Completed', score: 80 } as never
    expect(
      assessmentSummary([
        base,
        { ...(base as object), score: 60 } as never,
        { ...(base as object), status: 'Draft', score: 10 } as never,
      ]),
    ).toEqual({ total: 3, completed: 2, drafts: 1, averageScore: 70 })
  })

  it('shows the same client count as Client Management', () => {
    const dashboard = renderApp('/overview')
    const onboarded = metricValue('Clients onboarded')
    dashboard.unmount()
    renderApp('/clients')
    expect(summaryValue('Client summary', 'Total clients')).toBe(onboarded)
  })

  it('shows the same pipeline figures as the Funding Pipeline page', () => {
    const dashboard = renderApp('/overview')
    const inPipeline = metricValue('Clients in pipeline')
    const hint = screen.getByText(/active · \d+ actions? due/).textContent ?? ''
    dashboard.unmount()
    renderApp('/funding-pipeline')
    const region = 'Funding pipeline summary'
    expect(summaryValue(region, 'Clients in pipeline')).toBe(inPipeline)
    expect(hint).toContain(`${summaryValue(region, 'Active pipeline')} active`)
    expect(hint).toContain(`${summaryValue(region, 'Actions due')} action`)
  })

  it('shows zeros for a workspace with no records', async () => {
    const user = userEvent.setup()
    renderApp('/overview')
    await user.click(
      screen.getByRole('button', { name: 'Northstar Advisory Organisation Owner' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Mavuno Finance Organisation Admin' }),
    )
    expect(metricValue('Clients onboarded')).toBe(0)
    expect(metricValue('Clients in pipeline')).toBe(0)
    expect(metricValue('Funding disbursed')).toBe(0)
  })
})

describe('assessment improvements', () => {
  it('formats scores to one decimal place', async () => {
    const { formatScore } = await import('./utils/fundability')
    expect(formatScore(4.8)).toBe('4.8')
    expect(formatScore(3.0999999)).toBe('3.1')
    expect(formatScore(14.35)).toBe('14.4')
    expect(formatScore(6)).toBe('6')
  })

  it('searches for a client instead of using a drop-down', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    renderApp('/assessments')
    await user.click(screen.getByRole('button', { name: 'New assessment' }))
    expect(
      screen.getByRole('heading', { level: 1, name: 'SME Fundability Assessment' }),
    ).toBeInTheDocument()

    const picker = screen.getByRole('combobox', { name: 'Client *' })
    await user.click(picker)
    await user.keyboard('zzz')
    expect(screen.getByText(/No client matches/)).toBeInTheDocument()

    await user.clear(picker)
    await user.keyboard('kijani')
    await user.click(screen.getByRole('option', { name: /Kijani Foods Ltd/ }))
    expect(picker).toHaveValue('Kijani Foods Ltd — LC/A2F/DEC-2026/004')
    expect(screen.getByRole('combobox', { name: 'Client tier' })).toBeInTheDocument()
  })
})

describe('funder Excel import', () => {
  it('maps flexible headings, cleans values and flags problems', async () => {
    const { parseFunderRows, parseCsv } = await import('./utils/funderImport')
    const table = parseCsv(
      [
        'Name,Type,Instruments,Min,Max,Window',
        'Acme Microfinance,Microfinance,"Loan, Grant",50K,2.5M,Open',
        ',Bank,Debt,1,2,Open',
        'Existing Bank,Commercial bank,Debt,0,0,Closed',
        'acme microfinance,Bank,Debt,0,0,Rolling',
        'Odd Fund,Mystery,unknown,abc,100,',
      ].join('\n'),
    )
    const { rows, fatal } = parseFunderRows(table, ['Existing Bank'])
    expect(fatal).toBeUndefined()
    expect(rows).toHaveLength(5)
    expect(rows[0].draft).toMatchObject({
      name: 'Acme Microfinance',
      category: 'Microfinance institution',
      financingInstruments: ['Debt', 'Grant'],
      minimumFunding: 50_000,
      maximumFunding: 2_500_000,
      applicationWindow: 'Open',
    })
    expect(rows[1].errors).toContain('Funder name is missing')
    expect(rows[2].duplicate).toBe(true)
    expect(rows[3].duplicate).toBe(true)
    expect(rows[4].warnings.length).toBeGreaterThanOrEqual(2)
    expect(parseFunderRows([['Foo', 'Bar'], ['a', 'b']], []).fatal).toMatch(/Funder name/)
  })

  it('previews an uploaded file and adds the funders to the directory', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    renderApp('/funders')
    await user.click(screen.getByRole('tab', { name: 'Import from Excel' }))

    const csv = [
      'Funder name,Category,Financing instruments,Minimum funding (KES),Maximum funding (KES)',
      'Baobab Growth Fund,Impact investment fund,Equity,1000000,15000000',
      'Savannah Credit,Commercial bank,Debt,200000,5000000',
    ].join('\n')
    await user.upload(
      screen.getByLabelText('Funders file'),
      new File([csv], 'funders.csv', { type: 'text/csv' }),
    )

    expect(await screen.findByText('2 ready to import')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Import 2 funders' }))

    expect(screen.getByRole('tab', { name: 'Directory' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getAllByText('Baobab Growth Fund').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Savannah Credit').length).toBeGreaterThan(0)
  })
})

describe('requirements tabs', () => {
  it('lists requirements on a funding opportunity and shows them in its details', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    renderApp('/opportunities')
    await user.click(screen.getByRole('button', { name: 'Add opportunity' }))
    await user.type(screen.getByLabelText(/Opportunity name/), 'Women in Agribusiness Fund')

    await user.click(screen.getByRole('tab', { name: /Requirements/ }))
    await user.type(
      screen.getByPlaceholderText(/audited financial statements/),
      'Three years of audited accounts{Enter}',
    )
    expect(screen.getByText('Three years of audited accounts')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Requirements (1)' })).toBeInTheDocument()

    const dialog = screen.getByRole('dialog', { name: 'Add opportunity' })
    await user.click(within(dialog).getByRole('button', { name: 'Add opportunity' }))
    expect(await screen.findByText('Requirements (1)')).toBeInTheDocument()
    expect(screen.getByText('Three years of audited accounts')).toBeInTheDocument()
  })

  it('lists requirements on a new business opportunity', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    renderApp('/new-business')
    await user.click(screen.getByRole('button', { name: /Add opportunity|Add new business/ }))
    await user.click(screen.getByRole('tab', { name: /Requirements/ }))
    await user.type(
      screen.getByPlaceholderText(/audited financial statements/),
      'Company registration certificate{Enter}',
    )
    expect(screen.getByRole('tab', { name: 'Requirements (1)' })).toBeInTheDocument()
  })
})

describe('client reference numbers', () => {
  it('formats references as LC/A2F/MONTH-YEAR/SEQUENCE', async () => {
    const { formatClientReference, nextClientReference, isClientReference } =
      await import('./utils/clientReference')
    expect(formatClientReference('2026-02-14', 1)).toBe('LC/A2F/FEB-2026/001')
    expect(formatClientReference('2026-06-30T10:00:00.000Z', 4)).toBe('LC/A2F/JUN-2026/004')
    expect(isClientReference('LC/A2F/MAR-2026/002')).toBe(true)
    expect(isClientReference('CF-NA-0001')).toBe(false)

    const existing = [
      { clientNumber: 'LC/A2F/FEB-2026/001' },
      { clientNumber: 'LC/A2F/MAR-2026/002' },
    ]
    // The sequence carries on within a year, whatever the month...
    expect(nextClientReference(existing, new Date(2026, 4, 3))).toBe('LC/A2F/MAY-2026/003')
    // ...and restarts at 001 in a new year.
    expect(nextClientReference(existing, new Date(2027, 0, 5))).toBe('LC/A2F/JAN-2027/001')
  })

  it('converts older references in onboarding order without touching new ones', async () => {
    const { migrateClientReferences } = await import('./utils/clientReference')
    const migrated = migrateClientReferences([
      { clientNumber: 'CF-NA-0001', createdAt: '2026-12-01' },
      { clientNumber: 'LC/A2F/FEB-2026/001', createdAt: '2026-02-10' },
      { clientNumber: 'CF-NA-0002', createdAt: '2026-11-20' },
      { clientNumber: 'CF-NA-0003', createdAt: '2025-08-02' },
    ])
    expect(migrated.map((client) => client.clientNumber)).toEqual([
      'LC/A2F/DEC-2026/003',
      'LC/A2F/FEB-2026/001',
      'LC/A2F/NOV-2026/002',
      'LC/A2F/AUG-2025/001',
    ])
  })

  it('shows the new reference on seeded clients and no owner role next to your name', () => {
    window.localStorage.clear()
    renderApp('/clients')
    expect(screen.getByText('LC/A2F/DEC-2026/004')).toBeInTheDocument()
    const signOut = screen.getByRole('button', { name: 'Sign out demo session' })
    expect(
      within(signOut.parentElement as HTMLElement).queryByText('Organisation Owner'),
    ).toBeNull()
    expect(screen.queryByText('Owner')).toBeNull()
  })

  it('gives a newly registered client the next reference in sequence', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    renderApp('/clients')
    await user.click(screen.getByRole('button', { name: 'Add new client' }))
    await user.type(screen.getByLabelText('Business name *'), 'Amani Foods')
    await user.type(screen.getByLabelText('Sector *'), 'Food processing')
    await user.type(screen.getByLabelText('Location *'), 'Mombasa')
    await user.type(screen.getByLabelText('Contact name *'), 'Amina Yusuf')
    await user.type(screen.getByLabelText('Email address *'), 'amina@amanifoods.co.ke')
    await user.type(screen.getByLabelText('Phone number *'), '+254 700 111 222')
    await user.click(screen.getByRole('button', { name: 'Register client' }))

    const year = new Date().getFullYear()
    const references = await screen.findAllByText(
      new RegExp(`^LC/A2F/[A-Z]{3}-${year}/\\d{3}$`),
    )
    // Seeded clients are numbered 001-004 for 2026, so the new client is 005.
    expect(references.some((el) => el.textContent?.endsWith(`-${year}/005`))).toBe(true)
  })
})

describe('reports sector chart', () => {
  it('shows clients by sector as a donut chart with a legend', () => {
    window.localStorage.clear()
    renderApp('/reports')
    const chart = screen.getByRole('img', { name: /Food processing|Agriculture|Dairy/i })
    expect(chart).toBeInTheDocument()
    expect(screen.getByText('clients')).toBeInTheDocument()
  })
})

describe('time-aware greeting', () => {
  afterEach(() => vi.useRealTimers())

  it('changes by itself as the clock passes 4pm while the page stays open', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 11, 24, 15, 59, 50))
    renderApp('/overview')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Good afternoon, Meshack' }),
    ).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(30_000)
    })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Good evening, Meshack' }),
    ).toBeInTheDocument()
  })

  it('says good morning before noon and good afternoon at noon', () => {
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
    vi.setSystemTime(new Date(2026, 11, 24, 9, 30, 0))
    const first = renderApp('/overview')
    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Meshack' })).toBeInTheDocument()
    first.unmount()
    vi.setSystemTime(new Date(2026, 11, 24, 12, 0, 0))
    renderApp('/overview')
    expect(screen.getByRole('heading', { level: 1, name: 'Good afternoon, Meshack' })).toBeInTheDocument()
  })
})

describe('access control', () => {
  it('only allows http(s) website links', async () => {
    const { toSafeUrl } = await import('./utils/safeUrl')
    expect(toSafeUrl('https://kcbgroup.com')).toBe('https://kcbgroup.com/')
    expect(toSafeUrl('kcbgroup.com')).toBe('https://kcbgroup.com/')
    expect(toSafeUrl('javascript:alert(1)')).toBeNull()
    expect(toSafeUrl('  JaVaScRiPt:alert(1)')).toBeNull()
    expect(toSafeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(toSafeUrl('')).toBeNull()
  })

  it('sends a first-time visitor to the sign-in screen, not the dashboard', async () => {
    const user = userEvent.setup()
    window.sessionStorage.clear()
    window.history.pushState({}, '', '/overview')
    const { default: App } = await import('./App')
    render(<App />)

    expect(window.location.pathname).toBe('/signin')
    expect(screen.queryByRole('heading', { level: 1, name: /^Good (morning|afternoon|evening)/ })).toBeNull()

    await user.click(screen.getByRole('button', { name: /sign in|log in|continue/i }))
    expect(
      await screen.findByRole('heading', { level: 1, name: /^Good (morning|afternoon|evening), Meshack$/ }),
    ).toBeInTheDocument()
    expect(window.sessionStorage.getItem('capitalflow.session.v1')).toBe('1')

    await user.click(screen.getByRole('button', { name: 'Sign out demo session' }))
    expect(window.location.pathname).toBe('/signin')
    expect(window.sessionStorage.getItem('capitalflow.session.v1')).toBeNull()
  })
})
