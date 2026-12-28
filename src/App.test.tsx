import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App'
import { ClientProvider } from './context/ClientProvider'
import { AssessmentProvider } from './context/AssessmentProvider'
import { DemoSessionProvider } from './context/DemoSessionProvider'
import { FunderProvider } from './context/FunderProvider'
import { OpportunityProvider } from './context/OpportunityProvider'
import { NewBusinessProvider } from './context/NewBusinessProvider'
import { ProposalProvider } from './context/ProposalProvider'
import { FundingPipelineProvider } from './context/FundingPipelineProvider'
import { readProposalAttachment } from './utils/proposalFiles'
import { demoFundingPipeline } from './data/fundingPipeline'
import { DocumentProvider } from './context/DocumentProvider'
import { readDocumentFile } from './utils/documentFiles'
import { EngagementProvider } from './context/EngagementProvider'
import { InvoiceProvider } from './context/InvoiceProvider'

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

describe('CapitalFlow routing', () => {
  it.each([
    ['/overview', /^Good (morning|afternoon|evening), Meshack$/],
    ['/clients', 'Client Management'],
    ['/assessments', 'SME Fundability Assessment'],
    ['/funders', 'Funders Directory'],
    ['/opportunities', 'Funding Opportunities'],
    ['/new-business', 'New Business Opportunities'],
    ['/proposals', 'Proposal Bank'],
    ['/funding-pipeline', 'Funding Pipeline'],
    ['/applications', 'Funding Pipeline'],
    ['/documents', 'Document Management'],
    ['/engagements', 'Engagements & Tasks'],
    ['/reports', 'Reports & Analytics'],
    ['/settings', 'Organisation Settings'],
    ['/invoices', 'Invoicing & Payments'],
  ])('renders %s as %s', (path, heading) => {
    renderApp(path)
    expect(
      screen.getByRole('heading', { level: 1, name: heading }),
    ).toBeInTheDocument()
  })

  it('changes routes from navigation', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(
      screen.getByRole('link', { name: 'Reports & Analytics' }),
    )

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Reports & Analytics',
      }),
    ).toBeInTheDocument()
  })
})

describe('demo session', () => {
  it('signs out and signs in through the demo authentication flow', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(
      screen.getByRole('button', { name: 'Sign out demo session' }),
    )
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Sign in to your workspace',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('DEMO AUTHENTICATION')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /^Good (morning|afternoon|evening), Meshack$/,
      }),
    ).toBeInTheDocument()
  })

  it('switches between demo organisations', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(
      screen.getByRole('button', {
        name: 'Northstar Advisory Organisation Owner',
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Mavuno Finance Organisation Admin',
      }),
    )

    expect(screen.getAllByText('Mavuno Finance')).not.toHaveLength(0)
  })
})

describe('client management', () => {
  it('registers and searches for a client', async () => {
    const user = userEvent.setup()
    renderApp('/clients')

    await user.click(
      screen.getByRole('button', { name: 'Add new client' }),
    )
    await user.type(screen.getByLabelText('Business name *'), 'Amani Foods')
    await user.type(screen.getByLabelText('Sector *'), 'Food processing')
    await user.type(screen.getByLabelText('Location *'), 'Mombasa')
    await user.type(screen.getByLabelText('Contact name *'), 'Amina Yusuf')
    await user.type(
      screen.getByLabelText('Email address *'),
      'amina@amani.example',
    )
    await user.type(screen.getByLabelText('Phone number *'), '+254 700 111 222')
    await user.click(
      screen.getByRole('button', { name: 'Register client' }),
    )

    expect(screen.getByText('Amani Foods')).toBeInTheDocument()

    await user.type(
      screen.getByRole('textbox', { name: 'Search clients' }),
      'Amani',
    )
    expect(screen.getByText('Amani Foods')).toBeInTheDocument()
  })
})

describe('SME assessment', () => {
  it('creates and shows a weighted assessment', async () => {
    window.localStorage.clear()
    const user = userEvent.setup()
    renderApp('/assessments')

    await user.click(
      screen.getByRole('button', { name: 'New assessment' }),
    )
    await user.click(screen.getByRole('combobox', { name: 'Client *' }))
    await user.keyboard('kijani')
    await user.click(screen.getByRole('option', { name: /Kijani Foods Ltd/ }))
    await user.click(
      screen.getByRole('button', { name: 'Create assessment' }),
    )

    expect(
      await screen.findByText('Kijani Foods Ltd'),
    ).toBeInTheDocument()
  })

  it('calculates a weighted fundability score', async () => {
    const { calculateFundabilityScore } =
      await import('./utils/fundability')

    expect(
      calculateFundabilityScore([
        { id: 'one', name: 'One', weight: 50, score: 40 },
        { id: 'two', name: 'Two', weight: 50, score: 30 },
      ]),
    ).toBe(70)
  })
})

describe('funders directory', () => {
  it('shows demo funders and their products', () => {
    renderApp('/funders')
    expect(screen.getByRole('heading', { level: 1, name: 'Funders Directory' })).toBeInTheDocument()
    expect(screen.getAllByText('Equity Bank Kenya').length).toBeGreaterThan(0)
  })

  it('opens the funder registration form', async () => {
    const user = userEvent.setup()
    renderApp('/funders')
    await user.click(screen.getByRole('button', { name: 'Register funder' }))
    expect(screen.getByRole('heading', { level: 2, name: 'Register funder' })).toBeInTheDocument()
  })
})

describe('funding opportunities', () => {
  it('shows demo opportunities and funder details', () => {
    renderApp('/opportunities')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Funding Opportunities' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'SME Growth Finance' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('GroFin Kenya').length).toBeGreaterThan(0)
  })

  it('creates an opportunity linked to a funder and filters it by search', async () => {
    const user = userEvent.setup()
    renderApp('/opportunities')

    await user.click(
      screen.getByRole('button', { name: 'Add opportunity' }),
    )
    await user.type(screen.getByLabelText('Opportunity name *'), 'Clean Energy Grant')
    await user.selectOptions(screen.getByLabelText('Instrument *'), 'Grant')
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Add opportunity',
      }),
    )

    expect(
      screen.getByRole('heading', { level: 2, name: 'Clean Energy Grant' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Equity Bank Kenya').length).toBeGreaterThan(0)

    await user.type(
      screen.getByRole('textbox', { name: 'Search opportunities' }),
      'Clean Energy',
    )
    expect(screen.getAllByText('Clean Energy Grant').length).toBeGreaterThan(0)
    expect(screen.queryByText('SME Growth Finance')).not.toBeInTheDocument()
  })

  it('keeps opportunity records scoped to the active demo organisation', async () => {
    const user = userEvent.setup()
    renderApp('/opportunities')

    await user.click(
      screen.getByRole('button', {
        name: 'Northstar Advisory Organisation Owner',
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Mavuno Finance Organisation Admin',
      }),
    )

    expect(screen.getByText('No opportunities found')).toBeInTheDocument()
    expect(screen.queryByText('SME Growth Finance')).not.toBeInTheDocument()
  })
})

describe('new business opportunities', () => {
  it('creates and searches a separate advisory prospect, then advances its stage', async () => {
    window.localStorage.removeItem('capitalflow.new-business.v1')
    const user = userEvent.setup()
    renderApp('/new-business')

    expect(
      screen.getByRole('heading', { level: 2, name: 'Pamoja Textiles' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add opportunity' }))
    await user.type(
      screen.getByLabelText('Business name *'),
      'Kipepeo Consulting Prospect',
    )
    await user.type(screen.getByLabelText('Sector *'), 'Agriculture')
    await user.type(screen.getByLabelText('Location *'), 'Nakuru')
    await user.type(screen.getByLabelText('Contact name *'), 'Asha Muli')
    await user.type(
      screen.getByLabelText('Consulting or advisory support needed'),
      'Prepare a lender-ready business plan',
    )
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Add opportunity',
      }),
    )

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Kipepeo Consulting Prospect',
      }),
    ).toBeInTheDocument()
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Update pipeline stage' }),
      'Contacted',
    )
    expect(
      screen.getByRole('combobox', { name: 'Update pipeline stage' }),
    ).toHaveValue('Contacted')

    await user.type(
      screen.getByRole('textbox', {
        name: 'Search new business opportunities',
      }),
      'Kipepeo',
    )
    expect(screen.getAllByText('Kipepeo Consulting Prospect').length).toBeGreaterThan(0)
    expect(screen.queryByText('Pamoja Textiles')).not.toBeInTheDocument()
  })

  it('keeps prospective business records scoped to the active organisation', async () => {
    window.localStorage.removeItem('capitalflow.new-business.v1')
    const user = userEvent.setup()
    renderApp('/new-business')

    await user.click(
      screen.getByRole('button', {
        name: 'Northstar Advisory Organisation Owner',
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Mavuno Finance Organisation Admin',
      }),
    )

    expect(
      screen.getByText('No business opportunities found'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Pamoja Textiles')).not.toBeInTheDocument()
  })
})

describe('proposal studio', () => {
  it('creates a client proposal linked to a business prospect and updates its status', async () => {
    window.localStorage.removeItem('capitalflow.proposals.v1')
    window.localStorage.removeItem('capitalflow.new-business.v1')
    const user = userEvent.setup()
    renderApp('/proposals')

    expect(
      screen.getAllByRole('heading', {
        level: 2,
        name: 'Finance Readiness and Lender Engagement',
      }),
    ).not.toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Create proposal' }))
    await user.type(
      screen.getByLabelText('Proposal title *'),
      'Capital Readiness Advisory',
    )
    await user.selectOptions(
      screen.getByLabelText('Business opportunity *'),
      'new-business-tawi-solar',
    )
    await user.type(screen.getByLabelText('Proposal date *'), '2026-12-17')
    await user.type(screen.getByLabelText('Valid until *'), '2027-01-17')
    await user.type(
      screen.getByLabelText('Scope of work *'),
      'Review financial statements and prepare a lender briefing.',
    )
    await user.type(
      screen.getByLabelText('Deliverables *'),
      'Readiness report and lender briefing.',
    )
    await user.type(
      screen.getByLabelText('Estimated timeline *'),
      'Three weeks',
    )
    await user.type(
      screen.getByLabelText('Payment terms *'),
      '50% upfront and 50% on completion.',
    )
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Create proposal',
      }),
    )

    expect(
      screen.getAllByRole('heading', {
        level: 2,
        name: 'Capital Readiness Advisory',
      }),
    ).not.toHaveLength(0)
    expect(screen.getByText('Prepared for Tawi Solar Services')).toBeInTheDocument()
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Update proposal status' }),
      'Sent',
    )
    expect(
      screen.getByRole('combobox', { name: 'Update proposal status' }),
    ).toHaveValue('Sent')
  })

  it('imports a manually prepared consultancy PDF into its own section', async () => {
    window.localStorage.removeItem('capitalflow.proposals.v1')
    const user = userEvent.setup()
    renderApp('/proposals')

    await user.click(
      screen.getByRole('tab', { name: 'Import proposal PDF' }),
    )
    await user.type(
      screen.getByLabelText('Proposal title *'),
      'Pamoja Advisory Services Offer',
    )
    await user.type(screen.getByLabelText('Proposal date *'), '2026-12-17')
    await user.type(screen.getByLabelText('Valid until *'), '2027-01-17')
    const pdfInput = screen.getByLabelText('Finished proposal PDF')
    await user.upload(
      pdfInput,
      new File(['not a PDF'], 'invalid-proposal.pdf', {
        type: 'application/pdf',
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Import proposal' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'does not appear to be a valid PDF',
    )
    expect(window.localStorage.getItem('capitalflow.proposals.v1')).toBeNull()

    await user.upload(
      pdfInput,
      new File(['%PDF-1.7\nConsultancy proposal'], 'pamoja-offer.pdf', {
        type: 'application/pdf',
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Import proposal' }))

    expect(
      await screen.findAllByRole('heading', {
        level: 2,
        name: 'Pamoja Advisory Services Offer',
      }),
    ).not.toHaveLength(0)
    expect(
      screen.getByRole('tab', { name: /Consultancy proposals/ }),
    ).toHaveAttribute('aria-selected', 'true')

    const savedStore = JSON.parse(
      window.localStorage.getItem('capitalflow.proposals.v1') ?? '{}',
    )
    const imported = savedStore.northstar.find(
      (proposal: { title: string }) =>
        proposal.title === 'Pamoja Advisory Services Offer',
    )
    const attachment = await readProposalAttachment(
      imported.attachment.id,
      'northstar',
    )
    expect(attachment?.fileName).toBe('pamoja-offer.pdf')
    expect(
      new TextDecoder().decode(attachment?.data),
    ).toContain('%PDF-1.7')
  })

  it('imports funding proposals for onboarded clients and links the financial institution', async () => {
    window.localStorage.removeItem('capitalflow.proposals.v1')
    const user = userEvent.setup()
    renderApp('/proposals')

    await user.click(
      screen.getByRole('tab', { name: 'Import proposal PDF' }),
    )
    await user.selectOptions(
      screen.getByLabelText('Proposal section'),
      'funding',
    )
    await user.type(
      screen.getByLabelText('Proposal title *'),
      'Kijani Foods Working Capital Request',
    )
    await user.selectOptions(
      screen.getByLabelText('Onboarded client'),
      'kijani-foods',
    )
    await user.selectOptions(
      screen.getByLabelText('Financial institution'),
      'funder-equity-bank',
    )
    await user.type(
      screen.getByLabelText('Funding amount requested (KES) *'),
      '5000000',
    )
    await user.type(
      screen.getByLabelText('Funding purpose *'),
      'Working capital and equipment expansion',
    )
    await user.type(screen.getByLabelText('Proposal date *'), '2026-12-17')
    await user.type(screen.getByLabelText('Valid until *'), '2027-01-17')
    await user.upload(
      screen.getByLabelText('Finished proposal PDF'),
      new File(['%PDF-1.7\nFunding request'], 'kijani-request.pdf', {
        type: 'application/pdf',
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Import proposal' }))

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Kijani Foods Working Capital Request',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('tab', { name: /Client funding proposals/ }),
    ).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.getByText('Kijani Foods Ltd → Equity Bank Kenya'),
    ).toBeInTheDocument()
    expect(screen.getByText('kijani-request.pdf')).toBeInTheDocument()
  })
})

describe('funding pipeline', () => {
  it('updates a client stage and details from the spreadsheet-style register', async () => {
    window.localStorage.removeItem('capitalflow.fundingPipeline.v1')
    const user = userEvent.setup()
    renderApp('/funding-pipeline')

    expect(screen.getByText('Kijani Foods Ltd')).toBeInTheDocument()
    expect(screen.getByText('Client reference')).toBeInTheDocument()
    expect(screen.getByText('Fundability score')).toBeInTheDocument()
    await user.selectOptions(
      screen.getByRole('combobox', {
        name: 'Update Kijani Foods Ltd pipeline stage',
      }),
      'On Hold',
    )
    await user.click(
      screen.getByRole('button', { name: 'Edit Kijani Foods Ltd' }),
    )
    await user.clear(screen.getByLabelText('Next action'))
    await user.type(
      screen.getByLabelText('Next action'),
      'Request updated management accounts',
    )
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(
      screen.getByRole('combobox', {
        name: 'Update Kijani Foods Ltd pipeline stage',
      }),
    ).toHaveValue('On Hold')
    expect(
      screen.getByText('Request updated management accounts'),
    ).toBeInTheDocument()
    const savedStore = JSON.parse(
      window.localStorage.getItem('capitalflow.fundingPipeline.v1') ?? '{}',
    )
    expect(savedStore.northstar[0]).toMatchObject({
      clientId: 'kijani-foods',
      stage: 'On Hold',
      nextAction: 'Request updated management accounts',
    })
  })
})

describe('document management', () => {
  it('shows the uploaded master checklist grouped into sections A-F', async () => {
    const user = userEvent.setup()
    renderApp('/documents')

    await user.click(
      screen.getByRole('tab', { name: 'Standard client checklist' }),
    )

    expect(screen.getByText('Requisite Client Documents List')).toBeInTheDocument()
    expect(screen.getByText('Company / Legal Entity Documents')).toBeInTheDocument()
    expect(screen.getByText('Offer-stage & Disbursement Documents')).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox')).toHaveLength(34)
  })

  it('explains that a file is required before upload', async () => {
    const user = userEvent.setup()
    renderApp('/documents')

    await user.click(screen.getByRole('button', { name: 'Upload document' }))
    await user.type(
      screen.getByLabelText('Document title *'),
      'Management accounts',
    )
    fireEvent.change(screen.getByLabelText('Date received *'), {
      target: { value: '2026-12-01' },
    })
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Upload document',
      }),
    )

    expect(
      screen.getByRole('alert').textContent,
    ).toBe('Choose a file before uploading the document.')
  })

  it('uploads a client document to local storage and keeps it organisation-scoped', async () => {
    window.localStorage.removeItem('capitalflow.documents.v1')
    const user = userEvent.setup()
    renderApp('/documents')

    await user.click(screen.getByRole('button', { name: 'Upload document' }))
    await user.type(
      screen.getByLabelText('Document title *'),
      'FY2025 audited statements',
    )
    await user.selectOptions(
      screen.getByLabelText('Category *'),
      'Financial statements',
    )
    await user.selectOptions(screen.getByLabelText('Status'), 'Verified')
    const receivedDate = screen.getByLabelText('Date received *')
    fireEvent.change(receivedDate, {
      target: { value: '2026-12-01' },
    })
    expect(receivedDate).toHaveValue('2026-12-01')
    const fileInput = screen.getByLabelText<HTMLInputElement>(/Choose file/)
    await user.upload(
      fileInput,
      new File(['financial data'], 'fy2025.pdf', { type: 'application/pdf' }),
    )
    expect(fileInput.files).toHaveLength(1)
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Upload document',
      }),
    )
    expect(
      await screen.findByText('FY2025 audited statements'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('combobox', {
        name: 'Update FY2025 audited statements status',
      }),
    ).toHaveValue('Verified')
    const savedStore = JSON.parse(
      window.localStorage.getItem('capitalflow.documents.v1') ?? '{}',
    )
    const savedDocument = savedStore.northstar[0]
    expect(savedDocument).toMatchObject({
      clientId: 'kijani-foods',
      category: 'Financial statements',
      fileName: 'fy2025.pdf',
    })
    expect(
      await readDocumentFile(savedDocument.id, 'northstar'),
    ).toMatchObject({
      fileName: 'fy2025.pdf',
      organizationId: 'northstar',
    })
    expect(
      await readDocumentFile(savedDocument.id, 'mavuno'),
    ).toBeUndefined()

    await user.click(
      screen.getByRole('button', {
        name: 'Northstar Advisory Organisation Owner',
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Mavuno Finance Organisation Admin',
      }),
    )
    expect(
      screen.getByText(
        'No documents yet. Upload a client document to start the library.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.queryByText('FY2025 audited statements'),
    ).not.toBeInTheDocument()
  })
})

describe('engagements and tasks', () => {
  it('creates an engagement and an associated task', async () => {
    window.localStorage.removeItem('capitalflow.engagements.v1')
    window.localStorage.removeItem('capitalflow.tasks.v1')
    const user = userEvent.setup()
    renderApp('/engagements')

    await user.click(
      screen.getByRole('button', { name: 'Create engagement' }),
    )
    await user.type(
      screen.getByLabelText('Engagement title *'),
      'Working capital readiness',
    )
    await user.selectOptions(
      screen.getByLabelText('Engagement type *'),
      'Access to finance',
    )
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Create engagement',
      }),
    )
    expect(screen.getByText('Working capital readiness')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add task' }))
    await user.type(
      screen.getByLabelText('Task title *'),
      'Collect bank statements',
    )
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Create task',
      }),
    )
    await user.click(screen.getByRole('tab', { name: /Tasks/ }))
    expect(screen.getByText('Collect bank statements')).toBeInTheDocument()
  })
})

describe('funding pipeline creation and migration', () => {
  it('adds an existing client as a new pipeline row', async () => {
    window.localStorage.setItem(
      'capitalflow.fundingPipeline.v1',
      JSON.stringify({
        northstar: demoFundingPipeline.filter(
          (record) => record.clientId !== 'mara-artisan',
        ),
      }),
    )
    const user = userEvent.setup()
    renderApp('/funding-pipeline')

    await user.click(screen.getByRole('button', { name: 'Add client' }))
    await user.selectOptions(
      screen.getByLabelText('Client *'),
      'mara-artisan',
    )
    await user.click(screen.getByRole('button', { name: 'Add to pipeline' }))

    expect(screen.getByText('Mara Artisan Works')).toBeInTheDocument()
    const savedStore = JSON.parse(
      window.localStorage.getItem('capitalflow.fundingPipeline.v1') ?? '{}',
    )
    expect(savedStore.northstar[0]).toMatchObject({
      clientId: 'mara-artisan',
      stage: 'Scouting',
      fundingNeed: 1800000,
    })
  })

  it('migrates existing application records without deleting their source data', () => {
    window.localStorage.removeItem('capitalflow.fundingPipeline.v1')
    window.localStorage.setItem(
      'capitalflow.applications.v1',
      JSON.stringify({
        northstar: [
          {
            id: 'legacy-kijani',
            organizationId: 'northstar',
            clientId: 'kijani-foods',
            stage: 'Under review',
            amountRequested: 5200000,
            nextFollowUpDate: '2026-12-29',
            outstandingItems: 'Updated accounts',
            notes: 'Waiting for lender feedback',
            outcome: '',
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-10T00:00:00.000Z',
          },
        ],
      }),
    )
    renderApp('/funding-pipeline')

    expect(
      screen.getByRole('combobox', {
        name: 'Update Kijani Foods Ltd pipeline stage',
      }),
    ).toHaveValue('Funder Engagement')
    expect(window.localStorage.getItem('capitalflow.applications.v1')).toContain(
      'legacy-kijani',
    )
  })

  it('keeps pipeline records scoped to the active organisation', async () => {
    window.localStorage.removeItem('capitalflow.fundingPipeline.v1')
    window.localStorage.removeItem('capitalflow.applications.v1')
    const user = userEvent.setup()
    renderApp('/funding-pipeline')

    await user.click(
      screen.getByRole('button', {
        name: 'Northstar Advisory Organisation Owner',
      }),
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Mavuno Finance Organisation Admin',
      }),
    )

    expect(
      screen.getByText(
        'No clients in the funding pipeline yet. Add a client to get started.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Kijani Foods Ltd')).not.toBeInTheDocument()
  })
})
