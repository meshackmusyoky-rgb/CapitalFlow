export type IconName =
  | 'grid'
  | 'users'
  | 'assessment'
  | 'building'
  | 'opportunity'
  | 'pipeline'
  | 'proposal'
  | 'application'
  | 'document'
  | 'tasks'
  | 'reports'
  | 'settings'
  | 'invoice'
  | 'chevron'
  | 'search'
  | 'bell'
  | 'menu'
  | 'close'
  | 'plus'
  | 'arrow'
  | 'lock'

export type Organization = {
  id: string
  name: string
  initials: string
  role: string
  country?: string
  currency?: string
  timeZone?: string
  email?: string
  phone?: string
  address?: string
  website?: string
  locale?: string
}

export type User = {
  id: string
  name: string
  initials: string
  role: string
}

export type ClientStatus =
  | 'Lead'
  | 'Registered'
  | 'Assessing'
  | 'Active'
  | 'Completed'
  | 'Inactive'

export type Client = {
  id: string
  organizationId: string
  clientNumber: string
  name: string
  initials: string
  sector: string
  status: ClientStatus
  updatedAt: string
  registrationNumber: string
  location: string
  description: string
  contactName: string
  email: string
  phone: string
  fundingAmount: number
  fundingPurpose: string
  instrument: string
  createdAt: string
}

export type ClientDraft = Omit<
  Client,
  'id' | 'organizationId' | 'clientNumber' | 'initials' | 'createdAt' | 'updatedAt'
>

export type NavigationItem = {
  label: string
  path: string
  icon: IconName
}

export type MetricTone = 'blue' | 'orange' | 'purple' | 'green'

export type DashboardMetric = {
  label: string
  value: string
  change: string
  tone: MetricTone
}

export type AssessmentStatus = 'Draft' | 'Completed'

export type AssessmentCategory = {
  id: string
  name: string
  weight: number
  score: number
}

export type AssessmentCriterion = {
  id: string
  categoryId: string
  categoryName: string
  name: string
  description: string
  maxPoints: number
  rating: RatingLabel
  score: number
}

export type RatingLabel =
  | 'Excellent'
  | 'Strong'
  | 'Adequate'
  | 'Weak'
  | 'Critical Gap'

export type Assessment = {
  id: string
  organizationId: string
  clientId: string
  assessmentNumber: string
  assessmentDate: string
  status: AssessmentStatus
  categories: AssessmentCategory[]
  score: number
  missingInformation: string
  weaknesses: string
  recommendations: string
  actionPlan: string
  methodologyVersion: string
  assessor: string
  sector: string
  clientTier: string
  contactDetails: string
  criteria: AssessmentCriterion[]
  fundabilityBand: string
  narrativeSummary: string
  createdAt: string
  updatedAt: string
}

export type FunderCategory =
  | 'Commercial bank'
  | 'Microfinance institution'
  | 'Development finance institution'
  | 'Impact investment fund'
  | 'Venture capital firm'
  | 'Angel investor network'
  | 'Grant body'
  | 'Donor programme'
  | 'Government financing programme'

export type FinancingInstrument = 'Debt' | 'Equity' | 'Grant'

export type Funder = {
  id: string
  organizationId: string
  name: string
  initials: string
  category: FunderCategory
  country: string
  website: string
  contactPerson: string
  email: string
  phone: string
  financingInstruments: FinancingInstrument[]
  minimumFunding: number
  maximumFunding: number
  preferredSectors: string
  geographicCoverage: string
  securityRequirements: string
  applicationProcess: string
  applicationWindow: 'Open' | 'Closed' | 'Rolling'
  lastVerified: string
  source: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type FunderDraft = Omit<
  Funder,
  'id' | 'organizationId' | 'initials' | 'createdAt' | 'updatedAt'
>

export type FunderProduct = {
  id: string
  organizationId: string
  funderId: string
  name: string
  instrument: FinancingInstrument
  minimumFunding: number
  maximumFunding: number
  repaymentPeriod: string
  interestRate: string
  eligibility: string
  applicationNotes: string
  createdAt: string
  updatedAt: string
}

export type FunderProductDraft = Omit<
  FunderProduct,
  'id' | 'organizationId' | 'createdAt' | 'updatedAt'
>

export type OpportunityStatus = 'Open' | 'Rolling' | 'Closed'

export type RequirementCategory =
  | 'Eligibility'
  | 'Documents'
  | 'Financial'
  | 'Legal & compliance'
  | 'Security / collateral'
  | 'Other'

export type Requirement = {
  id: string
  text: string
  category: RequirementCategory
  mandatory: boolean
}

export type FundingOpportunity = {
  id: string
  organizationId: string
  funderId: string
  productId: string
  title: string
  description: string
  eligibility: string
  minimumFunding: number
  maximumFunding: number
  instrument: FinancingInstrument
  sectors: string
  geographicCoverage: string
  openingDate: string
  closingDate: string
  status: OpportunityStatus
  source: string
  lastVerified: string
  notes: string
  requirements?: Requirement[]
  createdAt: string
  updatedAt: string
}

export type FundingOpportunityDraft = Omit<
  FundingOpportunity,
  'id' | 'organizationId' | 'createdAt' | 'updatedAt'
>

export type NewBusinessStage =
  | 'New enquiry'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal sent'
  | 'Engaged'
  | 'Closed - won'
  | 'Closed - lost'

export type NewBusinessOpportunity = {
  id: string
  organizationId: string
  businessName: string
  sector: string
  location: string
  contactName: string
  email: string
  phone: string
  assistanceNeeded: string
  estimatedFundingAmount: number
  stage: NewBusinessStage
  source: string
  notes: string
  requirements?: Requirement[]
  createdAt: string
  updatedAt: string
}

export type NewBusinessOpportunityDraft = Omit<
  NewBusinessOpportunity,
  'id' | 'organizationId' | 'createdAt' | 'updatedAt'
>

export type ProposalStatus =
  | 'Draft'
  | 'Sent'
  | 'Accepted'
  | 'Declined'
  | 'Expired'

export type ProposalAttachment = {
  id: string
  fileName: string
  fileType: 'application/pdf'
  fileSize: number
}

type ProposalBase = {
  id: string
  organizationId: string
  proposalNumber: string
  title: string
  status: ProposalStatus
  proposalDate: string
  validUntil: string
  attachment?: ProposalAttachment
  createdAt: string
  updatedAt: string
}

export type ConsultancyProposal = ProposalBase & {
  proposalType: 'consultancy'
  newBusinessOpportunityId: string
  executiveSummary: string
  scopeOfWork: string
  deliverables: string
  timeline: string
  professionalFees: number
  paymentTerms: string
  notes: string
}

export type FundingProposal = ProposalBase & {
  proposalType: 'funding'
  clientId: string
  funderId: string
  fundingAmount: number
  fundingPurpose: string
}

export type Proposal = ConsultancyProposal | FundingProposal

type ProposalManagedFields =
  | 'id'
  | 'organizationId'
  | 'proposalNumber'
  | 'attachment'
  | 'createdAt'
  | 'updatedAt'

export type ConsultancyProposalDraft = Omit<
  ConsultancyProposal,
  ProposalManagedFields
>

export type FundingProposalDraft = Omit<FundingProposal, ProposalManagedFields>

export type ProposalDraft = ConsultancyProposalDraft | FundingProposalDraft

export type FundingPipelineStage =
  | 'Scouting'
  | 'Diagnostic'
  | 'Proposal Prep'
  | 'Funder Engagement'
  | 'Disbursed'
  | 'On Hold'
  | 'Lost'

export type FundingPipelineRecord = {
  id: string
  organizationId: string
  clientId: string
  clientTier: string
  stage: FundingPipelineStage
  dateOnboarded: string
  fundingNeed: number
  fundabilityScore: number | null
  nextAction: string
  nextActionDate: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type FundingPipelineRecordDraft = Omit<
  FundingPipelineRecord,
  'id' | 'organizationId' | 'createdAt' | 'updatedAt'
>

export type ManagedDocumentCategory =
  | 'Business registration'
  | 'Financial statements'
  | 'Bank statements'
  | 'Tax compliance'
  | 'Management accounts'
  | 'Business plan'
  | 'Identification'
  | 'Legal & governance'
  | 'Funding application'
  | 'Other'

export type ManagedDocumentStatus =
  | 'Received'
  | 'Verified'
  | 'Needs update'
  | 'Expired'

export type ManagedDocument = {
  id: string
  organizationId: string
  documentNumber: string
  clientId: string
  title: string
  category: ManagedDocumentCategory
  status: ManagedDocumentStatus
  receivedDate: string
  expiryDate: string
  notes: string
  fileName: string
  fileType: string
  fileSize: number
  createdAt: string
  updatedAt: string
}

export type ManagedDocumentDraft = Omit<
  ManagedDocument,
  | 'id'
  | 'organizationId'
  | 'documentNumber'
  | 'fileName'
  | 'fileType'
  | 'fileSize'
  | 'createdAt'
  | 'updatedAt'
>

export type InvoiceStatus =
  | 'Draft'
  | 'Invoiced'
  | 'Partially paid'
  | 'Paid'
  | 'Overdue'
  | 'Overpaid'

export type Invoice = {
  id: string
  organizationId: string
  invoiceNumber: string
  clientId: string
  feeType: string
  description: string
  amountInvoiced: number
  invoiceDate: string
  dueDate: string
  amountReceived: number
  dateReceived: string
  status: InvoiceStatus
  notes: string
  createdAt: string
  updatedAt: string
}

export type InvoiceDraft = Omit<
  Invoice,
  'id' | 'organizationId' | 'invoiceNumber' | 'status' | 'createdAt' | 'updatedAt'
>

export type EngagementStatus = 'Planning' | 'Active' | 'On hold' | 'Completed' | 'Cancelled'
export type EngagementType =
  | 'Access to finance'
  | 'Investment readiness'
  | 'Assessment'
  | 'Proposal'
  | 'Due diligence'
  | 'Other'

export type Engagement = {
  id: string
  organizationId: string
  engagementNumber: string
  clientId: string
  title: string
  type: EngagementType
  status: EngagementStatus
  lead: string
  startDate: string
  targetDate: string
  description: string
  createdAt: string
  updatedAt: string
}

export type EngagementDraft = Omit<
  Engagement,
  'id' | 'organizationId' | 'engagementNumber' | 'createdAt' | 'updatedAt'
>

export type TaskStatus = 'Not started' | 'In progress' | 'Waiting' | 'Completed' | 'Cancelled'
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent'

export type WorkTask = {
  id: string
  organizationId: string
  engagementId: string
  clientId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignee: string
  dueDate: string
  completedDate: string
  createdAt: string
  updatedAt: string
}

export type WorkTaskDraft = Omit<
  WorkTask,
  'id' | 'organizationId' | 'createdAt' | 'updatedAt'
>
