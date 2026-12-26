export type DocumentChecklistSectionId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export type DocumentChecklistItem = {
  id: string
  sectionId: DocumentChecklistSectionId
  document: string
  required: 'Mandatory' | 'If Applicable'
  validityNote: string
}

export type DocumentChecklistSection = {
  id: DocumentChecklistSectionId
  title: string
  description: string
  stage: 'Onboarding & diagnostic' | 'Offer-stage & disbursement'
  items: DocumentChecklistItem[]
}

const item = (
  sectionId: DocumentChecklistSectionId,
  number: number,
  document: string,
  required: DocumentChecklistItem['required'],
  validityNote: string,
) => ({
  id: `${sectionId}-${number}`,
  sectionId,
  document,
  required,
  validityNote,
})

export const documentChecklistSections: DocumentChecklistSection[] = [
  {
    id: 'A',
    title: 'Company / Legal Entity Documents',
    description: 'Confirms the client is a legally registered, compliant business entity.',
    stage: 'Onboarding & diagnostic',
    items: [
      item('A', 1, 'Certificate of Incorporation', 'Mandatory', 'For limited companies'),
      item('A', 2, 'Business Name Registration', 'If Applicable', 'Only applies for sole proprietorships'),
      item('A', 3, 'CR12 — Company Search', 'Mandatory', 'For limited companies'),
      item('A', 4, 'Partnership Deed', 'If Applicable', 'Only applies for partnerships'),
      item('A', 5, 'Memorandum & Articles of Association (or equivalent)', 'Mandatory', ''),
      item('A', 6, 'KRA PIN Certificate — Company', 'Mandatory', ''),
      item('A', 7, 'Valid Business Permit & Relevant Business Licenses', 'Mandatory', 'Current year'),
      item('A', 8, 'Tax Compliance Certificate (TCC)', 'Mandatory', 'Current / not expired'),
    ],
  },
  {
    id: 'B',
    title: 'Directors & Shareholders Documents',
    description: 'Required for every director and shareholder listed on the CR12.',
    stage: 'Onboarding & diagnostic',
    items: [
      item('B', 1, 'National ID or Passport copies', 'Mandatory', 'All directors / shareholders'),
      item('B', 2, 'KRA PIN Certificates', 'Mandatory', 'All directors'),
      item('B', 3, 'CRB Clearance Certificates', 'Mandatory', 'All directors'),
      item('B', 4, 'Passport-size photographs', 'If Applicable', 'Where required by funder'),
      item('B', 5, 'Proof of residence', 'If Applicable', 'Utility bill or equivalent, where required'),
    ],
  },
  {
    id: 'C',
    title: 'Financial Documents',
    description: 'Required for diagnosis, fundability scoring and financial projections.',
    stage: 'Onboarding & diagnostic',
    items: [
      item('C', 1, 'Audited Financial Statements', 'Mandatory', 'Last 2–3 years; licensed & qualified auditor'),
      item('C', 2, 'Management Accounts', 'If Applicable', 'Most recent 6 months, where available'),
      item('C', 3, 'Bank Statements', 'Mandatory', 'Last 12 months, all operating accounts'),
      item('C', 4, 'VAT Returns', 'If Applicable', 'Last 6 months, if VAT registered'),
      item('C', 5, 'Existing Loan Statements / Schedules', 'If Applicable', 'Where facilities are already in place'),
      item('C', 6, 'Debtors & Creditors Aging Schedule', 'If Applicable', 'Where available'),
      item('C', 7, 'Signed Contracts / Orders', 'If Applicable', 'Evidence of forward revenue, where available'),
    ],
  },
  {
    id: 'D',
    title: 'Collateral & Security Documents',
    description: 'Proof of the security package offered against the facility.',
    stage: 'Onboarding & diagnostic',
    items: [
      item('D', 1, 'Title Deeds / Log Books for offered assets', 'If Applicable', 'For asset-backed facilities'),
      item('D', 2, 'Valuation Reports', 'If Applicable', 'Where available'),
      item('D', 3, 'Asset Register / Schedule of Movable Assets', 'If Applicable', ''),
      item('D', 4, 'Lease Agreements', 'If Applicable', 'Leased premises or equipment, where relevant'),
      item('D', 5, 'Insurance Policies covering offered collateral', 'If Applicable', 'Where held'),
    ],
  },
  {
    id: 'E',
    title: 'Engagement & Consent Documents',
    description: 'Signed by the client to formalise the Lindok Capital engagement.',
    stage: 'Onboarding & diagnostic',
    items: [
      item('E', 1, 'Non-Disclosure Agreement (NDA)', 'Mandatory', 'To be signed by both parties'),
      item('E', 2, 'Business Engagement Agreement', 'Mandatory', 'To be signed by both parties'),
      item('E', 3, 'Conflict of Interest Declaration', 'If Applicable', ''),
      item('E', 4, 'Photo & Video Consent', 'If Applicable', 'To be signed by both parties'),
      item('E', 5, 'Board Resolution authorising the engagement', 'If Applicable', "Where required by client's governance structure"),
    ],
  },
  {
    id: 'F',
    title: 'Offer-stage & Disbursement Documents',
    description: 'Required only once a funder issues terms.',
    stage: 'Offer-stage & disbursement',
    items: [
      item('F', 1, 'Board Resolution authorising borrowing', 'Mandatory', 'Where required'),
      item('F', 2, 'Signed Offer / Facility Letter', 'Mandatory', 'From the awarding funder'),
      item('F', 3, 'Signed Facility / Loan Agreement', 'Mandatory', 'Signed by both parties'),
      item('F', 4, 'Collateral registration documents', 'If Applicable', 'e.g., chattel mortgage, asset charge forms'),
    ],
  },
]
