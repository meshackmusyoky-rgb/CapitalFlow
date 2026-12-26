# CapitalFlow

CapitalFlow is a React + TypeScript application shell for an Access to Finance
Management System.

## Current functionality

Phase 1 architecture:

- Responsive CapitalFlow dashboard and navigation
- React Router routes for all existing workspace items
- Demo authentication flow
- Demo organisation switching
- Typed organisation, user, client and navigation models
- Component-based application structure
- Strict TypeScript configuration
- Automated routing, demo-session and client-management tests

Client Management:

- Organisation-scoped client register
- Unique client references
- Search and status filtering
- Create, view, edit and delete workflows
- Business profile, contact and funding-needs fields
- Browser-local demo persistence

SME Assessment:

- Lindok 23-criterion fundability scoring model
- Configurable client, assessor, tier and assessment-date details
- Automatic client-reference-based assessment reference
- Automatic fundability bands and lender narrative generation
- Category commentary and downloadable/printable reports

Funders Directory:

- Organisation-scoped funder profiles
- Funder categories and financing instruments
- Relationship contacts and verification details
- Funding tickets, sectors and application requirements
- Separate funder product register
- Browser-local funder and product persistence

Funding Opportunities:

- Organisation-scoped funding programme register linked to funders and optional products
- Search and status filtering, with create, view, edit and delete workflows
- Eligibility, amount range, instrument, sectors, geography, application dates and source tracking
- Browser-local opportunity persistence
- Manually maintained demo information only; availability and eligibility must be confirmed with funders

Funding Pipeline:

- One organisation-scoped pipeline record per client, following Scouting, Diagnostic, Proposal Prep, Funder Engagement, Disbursed, On Hold and Lost stages
- Spreadsheet-style register with client reference, sector, tier, funding need, fundability score, contact, next action, date and notes
- Fundability score and client tier can be drawn from the latest SME assessment when not entered on the pipeline record
- Search, stage filtering, inline stage updates, add, edit and remove workflows
- Browser-local demo persistence
- Existing application records are preserved and migrated to the closest client-level stage when first opened

New Business Opportunities:

- Separate, organisation-scoped pipeline for businesses seeking consulting or advisory assistance to access finance
- Lead contact, sector, location, support needs, estimated funding need and source tracking
- New enquiry, contacted, qualified, proposal sent, engaged and closed stages
- Search, stage filtering, create, view, edit and delete workflows
- Browser-local demo persistence, independent from funder funding programmes

Proposal Bank:

- Separate consultancy proposals for prospects and funding requests for onboarded clients addressed to financial institutions
- Import tab for manually prepared PDF proposals, linked to the related prospect or client and funder
- Uploaded PDFs are stored in browser IndexedDB only; document contents are not extracted or sent to a server
- Consultancy proposal drafting, reference numbers, validity dates, status tracking, scope, deliverables, timeline and fees
- Search, status filtering, proposal preview, PDF download, print, edit and delete workflows

Document Management:

- Organisation-scoped client document library with document references, categories, received/expiry dates, verification status and notes
- Standard client checklist based on Lindok's requisites list, grouped into sections A–F and selectable per client
- Onboarding/diagnostic and offer-stage/disbursement stages, mandatory/if-applicable markers, received tracking and checklist notes
- Upload, edit metadata, download and delete workflows with client, category, status and text filtering
- PDF, Word, Excel, CSV and common image files are stored in browser IndexedDB; metadata is stored in browser local storage
- Expired dates are surfaced automatically; files are not parsed, uploaded to a server or shared between devices

Engagements & Tasks:

- Organisation-scoped client engagements with references, type, status, lead, dates and scope
- Engagement and task views with search and status filtering
- Linked task planning with assignee, priority, due/completed dates and inline status updates
- Create, edit and delete workflows for engagements and tasks
- Browser-local demo persistence

Reports & Analytics:

- Live executive, funding pipeline, proposal, fundability, delivery and document summaries
- Sector, stage, proposal, readiness-band and document-status distributions
- Print view and CSV exports for clients, pipeline records and proposals
- Browser-local data only; no external reporting or analytics service

Organisation Settings:

- Organisation profile, contact, workspace role and identity controls
- Regional, currency, timezone and locale preferences
- Organisation-scoped demo notification preferences
- Browser-local data and storage information with module-data reset

Invoicing & Payments:

- Organisation-scoped client fee invoice register
- Invoiced, received, outstanding and overdue summaries
- Status derivation for draft, invoiced, partially paid, paid, overdue and overpaid records
- Search, status filtering, create, edit, delete and CSV export workflows
- Browser-local demo persistence

SME Assessment:

- Link assessments to registered clients
- Configurable category weights totalling 100%
- Weighted fundability scoring
- Draft and completed states
- Missing-information, weakness, recommendation and action-plan notes
- Browser-local assessment persistence

Authentication and organisation switching are demonstrations only. They do not
provide real security, authentication or tenant isolation.

## Project structure

```text
CapitalFlow/
├── public/
├── src/
│   ├── components/
│   │   ├── clients/         # Client register, form and profile details
│   │   ├── funders/         # Funder and product directory workflows
│   │   ├── opportunities/   # Funding opportunity register and form
│   │   ├── funding-pipeline/ # Client funding pipeline register and form
│   │   ├── new-business/    # Advisory prospect pipeline and form
│   │   ├── proposals/       # Proposal pipelines, import form and studio
│   │   └── documents/       # Client document library and upload form
│   ├── context/             # Demo session and organisation-scoped providers
│   ├── data/                # Typed demo data for each implemented module
│   ├── test/                # Test setup
│   ├── types/               # Shared client, funder and opportunity models
│   ├── App.test.tsx         # Routing, demo session and workflow tests
│   ├── App.tsx              # Router configuration
│   └── main.tsx             # Application entry point
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Requirements

- Node.js 20.19 or newer
- npm

## Installation

```powershell
Set-Location C:\Users\user\CapitalFlow
npm.cmd install
```

## Development

```powershell
npm.cmd run dev
```

Vite prints the local application address in the terminal.

## Validation commands

```powershell
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

Use `npm.cmd run test:watch` for interactive test development.

## Routes

- `/overview`
- `/clients`
- `/assessments`
- `/funders`
- `/opportunities`
- `/new-business`
- `/proposals`
- `/funding-pipeline`
- `/applications` (legacy redirect)
- `/documents`
- `/engagements`
- `/reports`
- `/settings`
- `/signin`

The root route redirects to `/overview`.

## Development boundary

Supabase, PostgreSQL, Row Level Security and paid services are intentionally not
connected. Engagements & Tasks, Reports & Analytics and Organisation Settings
remain placeholders until their development phase. Uploaded proposal and client
document files are stored only in the current browser and are not backed up or
shared between devices.

## Dynamic front end

Live overview dashboard:

- Every figure is derived from the organisation's real records (clients, assessments, pipeline, documents, invoices, tasks, opportunities, proposals) through `src/utils/insights.ts`
- Animated count-up metrics with six-month sparklines, a pipeline chart that switches between clients and value, and an animated readiness gauge
- Priority actions generated from overdue follow-ups, expiring documents, overdue invoices, due tasks and closing funding windows, with severity filters, dismiss and undo
- Time-aware greeting and a live clock

Global tools:

- Command palette (Ctrl/Cmd + K) searching every module, with quick actions, keyboard navigation and highlighted matches; results open the target list pre-filtered through a `?q=` link
- Notification centre with unread badge and mark-all-read, plus attention badges on sidebar items
- Toast messages with undo, animated route transitions, dynamic page titles
- Funding Pipeline board view with drag-and-drop between stages (and a keyboard-accessible stage selector); the Table/Board choice is remembered
- Respects `prefers-reduced-motion`; styles live in `src/dynamic.css`

Dashboard figure definitions (shared formulas in `src/utils/insights.ts`, also used by the Client, Funding Pipeline, Assessment and Reports pages):

- Clients onboarded = all clients on the register (same as Client Management "Total clients")
- Clients in pipeline = clients with a funding pipeline record; active = not Disbursed, Lost or On Hold; actions due = next action date reached
- Funding disbursed = funding need of clients at the Disbursed stage (the app does not yet record a separate amount received)
- Average score = mean of completed assessments only; drafts are excluded
