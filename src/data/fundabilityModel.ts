import type {
  AssessmentCategory,
  AssessmentCriterion,
  RatingLabel,
} from '../types/models'

export const ratingMultipliers: Record<RatingLabel, number> = {
  Excellent: 1,
  Strong: 0.8,
  Adequate: 0.6,
  Weak: 0.35,
  'Critical Gap': 0.1,
}

export const ratingLabels: RatingLabel[] = [
  'Excellent',
  'Strong',
  'Adequate',
  'Weak',
  'Critical Gap',
]

export const fundabilityBands = [
  {
    min: 0,
    max: 34.9,
    label: 'Not Fundable',
    recommendation:
      'The business is not currently fundable through conventional debt or equity channels. A structured remediation programme addressing the most material gaps is required before any funder engagement is attempted.',
  },
  {
    min: 35,
    max: 49.9,
    label: 'Not Yet Fundable – Significant Gaps',
    recommendation:
      'The business shows early potential but carries significant gaps across multiple assessment areas. Targeted remediation is required before a credible proposal can be packaged for funders.',
  },
  {
    min: 50,
    max: 64.9,
    label: 'Conditionally Fundable – Moderate Gaps',
    recommendation:
      'The business is conditionally fundable. Moderate gaps exist that should be addressed or explicitly mitigated in the proposal narrative before submission to reduce the risk of decline.',
  },
  {
    min: 65,
    max: 79.9,
    label: 'Fundable – Minor Gaps',
    recommendation:
      'The business is fundable. Minor gaps remain and should be addressed or transparently disclosed, but the overall profile supports proceeding to proposal development and funder engagement.',
  },
  {
    min: 80,
    max: 100,
    label: 'Highly Fundable – Ready for Engagement',
    recommendation:
      'The business presents a strong, well-rounded fundability profile and is ready for immediate proposal development and lender or investor engagement.',
  },
] as const

type CriterionSeed = [
  id: string,
  name: string,
  description: string,
  maxPoints: number,
]

const categorySeeds: Array<{
  id: string
  name: string
  weight: number
  criteria: CriterionSeed[]
}> = [
  {
    id: 'financial-health',
    name: 'Financial Health',
    weight: 30,
    criteria: [
      ['1.1', 'Revenue Trend (3-Year)', 'Consistency and direction of topline revenue over the last 3 years', 6],
      ['1.2', 'Profitability (Net Margin)', 'Net profit margin and earnings consistency', 6],
      ['1.3', 'Cash Flow & Liquidity', 'Operating cash flow strength and short-term liquidity', 6],
      ['1.4', 'Debt Service Coverage', 'Ability to service existing and proposed debt', 6],
      ['1.5', 'Working Capital Management', 'Efficiency of receivables, payables and inventory cycles', 6],
    ],
  },
  {
    id: 'collateral-security',
    name: 'Collateral & Security',
    weight: 20,
    criteria: [
      ['2.1', 'Fixed Asset Collateral Value', 'Quality and loan-to-value coverage of fixed assets', 8],
      ['2.2', 'Receivables / Contracts as Security', 'Strength and assignability of receivables or contracts', 6],
      ['2.3', 'Personal Guarantees / Director Assets', 'Willingness and capacity to provide personal security', 6],
    ],
  },
  {
    id: 'governance',
    name: 'Governance',
    weight: 15,
    criteria: [
      ['3.1', 'Legal Entity & Statutory Structure', 'Legal entity, shareholding and registration status', 4],
      ['3.2', 'Board / Oversight Structure', 'Existence and functioning of oversight', 4],
      ['3.3', 'Financial Record-Keeping & Audited Accounts', 'Quality and audit status of financial statements', 4],
      ['3.4', 'Internal Controls', 'Segregation of duties and approval processes', 3],
    ],
  },
  {
    id: 'market-position',
    name: 'Market Position',
    weight: 15,
    criteria: [
      ['4.1', 'Sector Growth Outlook', 'Growth trajectory and resilience of the operating sector', 4],
      ['4.2', 'Competitive Positioning', 'Differentiation and defensibility versus competitors', 4],
      ['4.3', 'Customer Concentration & Diversification', 'Revenue spread and concentration risk', 4],
      ['4.4', 'Track Record / Years in Operation', 'Length and stability of trading history', 3],
    ],
  },
  {
    id: 'management',
    name: 'Management',
    weight: 10,
    criteria: [
      ['5.1', 'Management Team Experience', 'Relevant sector and functional experience', 5],
      ['5.2', 'Succession & Key-Person Risk', 'Management bench and key-person dependency', 3],
      ['5.3', 'Credit / Repayment Track Record', 'History of repaying credit and supplier obligations', 2],
    ],
  },
  {
    id: 'compliance',
    name: 'Compliance',
    weight: 10,
    criteria: [
      ['6.1', 'Tax Compliance (KRA)', 'Tax compliance and filing status', 3],
      ['6.2', 'Statutory Registration & Licensing', 'Currency of statutory registrations and licenses', 3],
      ['6.3', 'Director CRB Status', 'Director credit reference status', 2],
      ['6.4', 'Regulatory Standing', 'Litigation, regulatory action or blacklisting', 2],
    ],
  },
]

export const fundabilityCategories: AssessmentCategory[] =
  categorySeeds.map(({ id, name, weight }) => ({
    id,
    name,
    weight,
    score: 0,
  }))

export function createDefaultCriteria(): AssessmentCriterion[] {
  return categorySeeds.flatMap((category) =>
    category.criteria.map(([id, name, description, maxPoints]) => ({
      id,
      categoryId: category.id,
      categoryName: category.name,
      name,
      description,
      maxPoints,
      rating: 'Adequate',
      score: maxPoints * ratingMultipliers.Adequate,
    })),
  )
}

export function getFundabilityBand(score: number) {
  return (
    fundabilityBands.find(
      (band) => score >= band.min && score <= band.max,
    ) ?? fundabilityBands[0]
  )
}
