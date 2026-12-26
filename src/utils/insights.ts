import type {
  Assessment,
  Client,
  Engagement,
  FundingOpportunity,
  FundingPipelineRecord,
  FundingPipelineStage,
  Funder,
  IconName,
  Invoice,
  ManagedDocument,
  NewBusinessOpportunity,
  Proposal,
  WorkTask,
} from '../types/models'
import { getFundabilityBand } from '../data/fundabilityModel'

export const pipelineStages: FundingPipelineStage[] = [
  'Scouting',
  'Diagnostic',
  'Proposal Prep',
  'Funder Engagement',
  'Disbursed',
  'On Hold',
  'Lost',
]

export type Severity = 'critical' | 'warning' | 'info'

export type ActionItem = {
  id: string
  severity: Severity
  icon: IconName
  title: string
  detail: string
  to: string
  date: string
}

export type SearchItem = {
  id: string
  group: string
  title: string
  subtitle: string
  to: string
  icon: IconName
}

export type InsightInput = {
  today: string
  clients: Client[]
  assessments: Assessment[]
  records: FundingPipelineRecord[]
  funders: Funder[]
  opportunities: FundingOpportunity[]
  newBusiness: NewBusinessOpportunity[]
  proposals: Proposal[]
  documents: ManagedDocument[]
  invoices: Invoice[]
  engagements: Engagement[]
  tasks: WorkTask[]
}

export type MetricInsight = {
  id: string
  label: string
  value: number
  format: 'number' | 'currency'
  hint: string
  tone: 'blue' | 'orange' | 'purple' | 'green'
  icon: IconName
  trend: number[]
  to: string
}

export type Insights = {
  metrics: MetricInsight[]
  stages: { stage: FundingPipelineStage; count: number; value: number }[]
  readiness: {
    average: number
    assessed: number
    high: number
    attention: number
    notReady: number
  }
  actions: ActionItem[]
  search: SearchItem[]
  activeRecords: number
  months: string[]
}

/** Single source of truth for pipeline totals, shared by the dashboard and the Funding Pipeline page. */
export function pipelineSummary(records: FundingPipelineRecord[], today: string) {
  const active = records.filter(
    (record) =>
      record.stage !== 'Disbursed' &&
      record.stage !== 'Lost' &&
      record.stage !== 'On Hold',
  )
  const disbursed = records.filter((record) => record.stage === 'Disbursed')
  return {
    total: records.length,
    active: active.length,
    activeValue: active.reduce((sum, record) => sum + record.fundingNeed, 0),
    totalFundingNeed: records.reduce((sum, record) => sum + record.fundingNeed, 0),
    disbursed: disbursed.length,
    disbursedValue: disbursed.reduce((sum, record) => sum + record.fundingNeed, 0),
    dueActions: records.filter(
      (record) =>
        record.nextActionDate &&
        record.nextActionDate <= today &&
        record.stage !== 'Disbursed' &&
        record.stage !== 'Lost',
    ).length,
  }
}

/** Single source of truth for assessment totals. Only completed assessments count towards the average. */
export function assessmentSummary(assessments: Assessment[]) {
  const completed = assessments.filter((a) => a.status === 'Completed')
  return {
    total: assessments.length,
    completed: completed.length,
    drafts: assessments.length - completed.length,
    averageScore:
      completed.length === 0
        ? 0
        : Math.round(completed.reduce((sum, a) => sum + a.score, 0) / completed.length),
  }
}

/** Single source of truth for client totals, matching the Client Management summary. */
export function clientSummary(clients: Client[]) {
  return {
    total: clients.length,
    active: clients.filter((client) => client.status === 'Active').length,
    assessing: clients.filter((client) => client.status === 'Assessing').length,
  }
}

export function localToday(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function toDay(value: string) {
  return value ? value.slice(0, 10) : ''
}

export function daysBetween(from: string, to: string) {
  const a = Date.parse(`${toDay(from)}T00:00:00Z`)
  const b = Date.parse(`${toDay(to)}T00:00:00Z`)
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.NaN
  return Math.round((b - a) / 86_400_000)
}

export function formatCompactCurrency(value: number, currency = 'KES') {
  const abs = Math.abs(value)
  if (abs >= 1_000_000_000) return `${currency} ${(value / 1_000_000_000).toFixed(1)}B`
  if (abs >= 1_000_000) return `${currency} ${(value / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${currency} ${Math.round(value / 1_000)}K`
  return `${currency} ${Math.round(value)}`
}

function monthKeys(today: string, count: number) {
  const [year, month] = today.split('-').map(Number)
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (count - 1 - index), 1))
    return {
      key: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }),
    }
  })
}

function bucket<T>(
  items: T[],
  keys: { key: string }[],
  getDate: (item: T) => string,
  getWeight: (item: T) => number = () => 1,
) {
  const totals = new Map(keys.map(({ key }) => [key, 0]))
  items.forEach((item) => {
    const key = toDay(getDate(item)).slice(0, 7)
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + getWeight(item))
  })
  return keys.map(({ key }) => totals.get(key) ?? 0)
}

const severityRank: Record<Severity, number> = {
  critical: 0,
  warning: 1,
  info: 2,
}

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function dueLabel(date: string, today: string) {
  const days = daysBetween(today, date)
  if (days < 0) return `${plural(Math.abs(days), 'day')} overdue`
  if (days === 0) return 'due today'
  if (days === 1) return 'due tomorrow'
  return `due in ${plural(days, 'day')}`
}

export function computeInsights(input: InsightInput): Insights {
  const {
    today,
    clients,
    assessments,
    records,
    funders,
    opportunities,
    newBusiness,
    proposals,
    documents,
    invoices,
    engagements,
    tasks,
  } = input

  const clientName = (id: string) =>
    clients.find((client) => client.id === id)?.name ?? 'Unlinked client'
  const months = monthKeys(today, 6)

  const closedStages: FundingPipelineStage[] = ['Disbursed', 'Lost', 'On Hold']
  const activeRecords = records.filter(
    (record) => !closedStages.includes(record.stage),
  )
  const pipeline = pipelineSummary(records, today)
  const clientTotals = clientSummary(clients)
  const disbursed = records.filter((record) => record.stage === 'Disbursed')

  const newClients = clients.filter((client) => {
    const age = daysBetween(client.createdAt, today)
    return age >= 0 && age <= 30
  })
  const draftAssessments = assessments.filter((a) => a.status === 'Draft')
  const unassessed = clients.filter(
    (client) =>
      client.status === 'Assessing' &&
      !assessments.some((assessment) => assessment.clientId === client.id),
  )
  const pendingAssessments = draftAssessments.length + unassessed.length

  const metrics: MetricInsight[] = [
    {
      id: 'clients',
      label: 'Clients onboarded',
      value: clientTotals.total,
      format: 'number',
      hint:
        clientTotals.total === 0
          ? 'No clients registered yet'
          : `${clientTotals.active} active · ${clientTotals.assessing} assessing${
              newClients.length > 0 ? ` · +${newClients.length} in 30 days` : ''
            }`,
      tone: 'blue',
      icon: 'users',
      trend: bucket(clients, months, (c) => c.createdAt),
      to: '/clients',
    },
    {
      id: 'assessments',
      label: 'Pending assessments',
      value: pendingAssessments,
      format: 'number',
      hint:
        pendingAssessments === 0
          ? 'All assessments are complete'
          : `${draftAssessments.length} draft · ${unassessed.length} not started`,
      tone: 'orange',
      icon: 'assessment',
      trend: bucket(assessments, months, (a) => a.createdAt),
      to: '/assessments',
    },
    {
      id: 'pipeline',
      label: 'Clients in pipeline',
      value: pipeline.total,
      format: 'number',
      hint:
        pipeline.total === 0
          ? 'No clients in the pipeline yet'
          : `${pipeline.active} active · ${pipeline.dueActions} action${
              pipeline.dueActions === 1 ? '' : 's'
            } due`,
      tone: 'purple',
      icon: 'application',
      trend: bucket(records, months, (r) => r.createdAt),
      to: '/funding-pipeline',
    },
    {
      id: 'secured',
      label: 'Funding disbursed',
      value: pipeline.disbursedValue,
      format: 'currency',
      hint:
        pipeline.disbursed === 0
          ? 'No disbursements recorded yet'
          : `Funding need of ${plural(pipeline.disbursed, 'disbursed client')}`,
      tone: 'green',
      icon: 'opportunity',
      trend: bucket(
        disbursed,
        months,
        (r) => r.updatedAt,
        (r) => r.fundingNeed,
      ),
      to: '/funding-pipeline',
    },
  ]

  const stages = pipelineStages.map((stage) => {
    const inStage = records.filter((record) => record.stage === stage)
    return {
      stage,
      count: inStage.length,
      value: inStage.reduce((sum, record) => sum + record.fundingNeed, 0),
    }
  })

  const completedAssessments = assessments.filter((a) => a.status === 'Completed')
  const assessmentTotals = assessmentSummary(assessments)
  const readiness = {
    assessed: assessmentTotals.completed,
    average: assessmentTotals.averageScore,
    high: completedAssessments.filter((a) => getFundabilityBand(a.score).min >= 65).length,
    attention: completedAssessments.filter((a) => {
      const min = getFundabilityBand(a.score).min
      return min >= 35 && min < 65
    }).length,
    notReady: completedAssessments.filter((a) => getFundabilityBand(a.score).min < 35).length,
  }

  const actions: ActionItem[] = []

  activeRecords.forEach((record) => {
    if (!record.nextActionDate) return
    const days = daysBetween(today, record.nextActionDate)
    if (days > 3) return
    actions.push({
      id: `pipeline-${record.id}`,
      severity: days < 0 ? 'critical' : 'warning',
      icon: 'application',
      title: `Follow-up ${dueLabel(record.nextActionDate, today)}`,
      detail: `${clientName(record.clientId)} · ${record.nextAction || record.stage}`,
      to: '/funding-pipeline',
      date: record.nextActionDate,
    })
  })

  documents.forEach((doc) => {
    if (!doc.expiryDate) return
    const days = daysBetween(today, doc.expiryDate)
    if (Number.isNaN(days) || days > 30) return
    actions.push({
      id: `document-${doc.id}`,
      severity: days < 0 || doc.status === 'Expired' ? 'critical' : 'warning',
      icon: 'document',
      title:
        days < 0
          ? `${doc.title} expired`
          : `${doc.title} expires in ${plural(days, 'day')}`,
      detail: clientName(doc.clientId),
      to: '/documents',
      date: doc.expiryDate,
    })
  })

  invoices.forEach((invoice) => {
    const settled =
      invoice.status === 'Paid' ||
      invoice.status === 'Overpaid' ||
      invoice.status === 'Draft' ||
      invoice.amountReceived >= invoice.amountInvoiced
    if (settled || !invoice.dueDate) return
    const days = daysBetween(today, invoice.dueDate)
    if (days > 7) return
    actions.push({
      id: `invoice-${invoice.id}`,
      severity: days < 0 ? 'critical' : 'warning',
      icon: 'invoice',
      title: `Invoice ${invoice.invoiceNumber} ${dueLabel(invoice.dueDate, today)}`,
      detail: `${clientName(invoice.clientId)} · ${formatCompactCurrency(
        invoice.amountInvoiced - invoice.amountReceived,
      )} outstanding`,
      to: '/invoices',
      date: invoice.dueDate,
    })
  })

  tasks.forEach((task) => {
    if (
      task.status === 'Completed' ||
      task.status === 'Cancelled' ||
      !task.dueDate
    )
      return
    const days = daysBetween(today, task.dueDate)
    if (days > 3) return
    actions.push({
      id: `task-${task.id}`,
      severity: days < 0 || task.priority === 'Urgent' ? 'critical' : 'warning',
      icon: 'tasks',
      title: `${task.title} ${dueLabel(task.dueDate, today)}`,
      detail: `${clientName(task.clientId)} · ${task.assignee || 'Unassigned'}`,
      to: '/engagements',
      date: task.dueDate,
    })
  })

  opportunities.forEach((opportunity) => {
    if (opportunity.status === 'Closed' || !opportunity.closingDate) return
    const days = daysBetween(today, opportunity.closingDate)
    if (days < 0 || days > 14) return
    actions.push({
      id: `opportunity-${opportunity.id}`,
      severity: days <= 3 ? 'warning' : 'info',
      icon: 'opportunity',
      title: `${opportunity.title} closes ${days === 0 ? 'today' : `in ${plural(days, 'day')}`}`,
      detail: 'Funding opportunity',
      to: '/opportunities',
      date: opportunity.closingDate,
    })
  })

  proposals.forEach((proposal) => {
    if (proposal.status !== 'Sent' || !proposal.validUntil) return
    const days = daysBetween(today, proposal.validUntil)
    if (days > 7) return
    actions.push({
      id: `proposal-${proposal.id}`,
      severity: days < 0 ? 'warning' : 'info',
      icon: 'proposal',
      title:
        days < 0
          ? `${proposal.title} has lapsed`
          : `${proposal.title} valid for ${plural(days, 'more day')}`,
      detail: proposal.proposalNumber,
      to: '/proposals',
      date: proposal.validUntil,
    })
  })

  draftAssessments.forEach((assessment) => {
    actions.push({
      id: `assessment-${assessment.id}`,
      severity: 'info',
      icon: 'assessment',
      title: 'Draft assessment awaiting completion',
      detail: `${clientName(assessment.clientId)} · ${assessment.assessmentNumber}`,
      to: '/assessments',
      date: toDay(assessment.assessmentDate),
    })
  })

  actions.sort(
    (a, b) =>
      severityRank[a.severity] - severityRank[b.severity] ||
      a.date.localeCompare(b.date),
  )

  const search: SearchItem[] = [
    ...clients.map((c) => ({
      id: `c-${c.id}`,
      group: 'Clients',
      title: c.name,
      subtitle: `${c.clientNumber} · ${c.sector} · ${c.status}`,
      to: `/clients?q=${encodeURIComponent(c.name)}`,
      icon: 'users' as const,
    })),
    ...funders.map((f) => ({
      id: `f-${f.id}`,
      group: 'Funders',
      title: f.name,
      subtitle: `${f.category} · ${f.applicationWindow}`,
      to: `/funders?q=${encodeURIComponent(f.name)}`,
      icon: 'building' as const,
    })),
    ...opportunities.map((o) => ({
      id: `o-${o.id}`,
      group: 'Funding opportunities',
      title: o.title,
      subtitle: `${o.instrument} · ${o.status}`,
      to: `/opportunities?q=${encodeURIComponent(o.title)}`,
      icon: 'opportunity' as const,
    })),
    ...newBusiness.map((n) => ({
      id: `n-${n.id}`,
      group: 'New business',
      title: n.businessName,
      subtitle: `${n.stage} · ${n.sector}`,
      to: `/new-business?q=${encodeURIComponent(n.businessName)}`,
      icon: 'pipeline' as const,
    })),
    ...proposals.map((p) => ({
      id: `p-${p.id}`,
      group: 'Proposals',
      title: p.title,
      subtitle: `${p.proposalNumber} · ${p.status}`,
      to: `/proposals?q=${encodeURIComponent(p.proposalNumber)}`,
      icon: 'proposal' as const,
    })),
    ...documents.map((d) => ({
      id: `d-${d.id}`,
      group: 'Documents',
      title: d.title,
      subtitle: `${d.documentNumber} · ${clientName(d.clientId)}`,
      to: `/documents?q=${encodeURIComponent(d.documentNumber)}`,
      icon: 'document' as const,
    })),
    ...engagements.map((e) => ({
      id: `e-${e.id}`,
      group: 'Engagements',
      title: e.title,
      subtitle: `${e.engagementNumber} · ${e.status}`,
      to: `/engagements?q=${encodeURIComponent(e.engagementNumber)}`,
      icon: 'tasks' as const,
    })),
    ...invoices.map((i) => ({
      id: `i-${i.id}`,
      group: 'Invoices',
      title: `${i.invoiceNumber} · ${clientName(i.clientId)}`,
      subtitle: `${i.feeType} · ${i.status}`,
      to: `/invoices?q=${encodeURIComponent(i.invoiceNumber)}`,
      icon: 'invoice' as const,
    })),
  ]

  return {
    metrics,
    stages,
    readiness,
    actions,
    search,
    activeRecords: activeRecords.length,
    months: months.map((m) => m.label),
  }
}

export function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
