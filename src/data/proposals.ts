import type { Proposal } from '../types/models'

export const demoProposals: Proposal[] = [
  {
    proposalType: 'consultancy',
    id: 'proposal-pamoja-readiness',
    organizationId: 'northstar',
    proposalNumber: 'CFP-NA-0001',
    newBusinessOpportunityId: 'new-business-pamoja-textiles',
    title: 'Finance Readiness and Lender Engagement',
    status: 'Sent',
    proposalDate: '2026-12-12',
    validUntil: '2027-01-12',
    executiveSummary:
      'A focused advisory engagement to prepare Pamoja Textiles for informed discussions with appropriate finance providers.',
    scopeOfWork:
      'Review available financial and business records, identify lender-readiness gaps, and prepare a tailored financing brief.',
    deliverables:
      'Readiness review; prioritised information checklist; lender-ready financing brief; one lender-engagement preparation session.',
    timeline: 'Three weeks from engagement start',
    professionalFees: 85000,
    paymentTerms: '50% on acceptance; 50% on delivery of the financing brief.',
    notes: 'Fees exclude third-party charges and applicable taxes.',
    createdAt: '2026-12-12T09:00:00.000Z',
    updatedAt: '2026-12-12T09:00:00.000Z',
  },
  {
    proposalType: 'consultancy',
    id: 'proposal-tawi-discovery',
    organizationId: 'northstar',
    proposalNumber: 'CFP-NA-0002',
    newBusinessOpportunityId: 'new-business-tawi-solar',
    title: 'Investment Readiness Discovery',
    status: 'Draft',
    proposalDate: '2026-12-16',
    validUntil: '2027-01-16',
    executiveSummary:
      'An initial diagnostic to clarify Tawi Solar Services’ financing goals and advisory requirements.',
    scopeOfWork:
      'Hold a discovery meeting, review the business profile and current funding plans, and agree priority readiness actions.',
    deliverables:
      'Discovery meeting; concise investment-readiness assessment; recommended advisory workplan.',
    timeline: 'One week from engagement start',
    professionalFees: 35000,
    paymentTerms: 'Payable in full on acceptance of this proposal.',
    notes: '',
    createdAt: '2026-12-16T09:00:00.000Z',
    updatedAt: '2026-12-16T09:00:00.000Z',
  },
]
