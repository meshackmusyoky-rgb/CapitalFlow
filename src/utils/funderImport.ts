import type {
  FinancingInstrument,
  FunderCategory,
  FunderDraft,
} from '../types/models'
import { localToday } from './insights'

export const funderCategories: FunderCategory[] = [
  'Commercial bank',
  'Microfinance institution',
  'Development finance institution',
  'Impact investment fund',
  'Venture capital firm',
  'Angel investor network',
  'Grant body',
  'Donor programme',
  'Government financing programme',
]

export const funderTemplateHeaders = [
  'Funder name',
  'Category',
  'Country',
  'Website',
  'Contact person',
  'Email',
  'Phone',
  'Financing instruments',
  'Minimum funding (KES)',
  'Maximum funding (KES)',
  'Preferred sectors',
  'Geographic coverage',
  'Security requirements',
  'Application process',
  'Application window',
  'Source',
  'Notes',
]

export const funderTemplateExample = [
  'Example Bank Kenya',
  'Commercial bank',
  'Kenya',
  'https://www.example.co.ke',
  'Jane Mwangi',
  'jane@example.co.ke',
  '+254700000000',
  'Debt, Grant',
  '500000',
  '20000000',
  'Agriculture, Retail',
  'Kenya',
  'Chattels, guarantees',
  'Apply through the SME desk',
  'Rolling',
  'Funder website',
  '',
]

type Field =
  | 'name'
  | 'category'
  | 'country'
  | 'website'
  | 'contactPerson'
  | 'email'
  | 'phone'
  | 'instruments'
  | 'minimumFunding'
  | 'maximumFunding'
  | 'preferredSectors'
  | 'geographicCoverage'
  | 'securityRequirements'
  | 'applicationProcess'
  | 'applicationWindow'
  | 'source'
  | 'notes'

const headerAliases: Record<Field, string[]> = {
  name: ['fundername', 'name', 'funder', 'institution', 'organisation', 'organization', 'fundingorganisation'],
  category: ['category', 'type', 'fundertype', 'fundercategory'],
  country: ['country', 'location', 'basedin'],
  website: ['website', 'url', 'web', 'site'],
  contactPerson: ['contactperson', 'contact', 'contactname', 'relationshipmanager'],
  email: ['email', 'emailaddress', 'contactemail'],
  phone: ['phone', 'telephone', 'mobile', 'tel', 'phonenumber', 'contactphone'],
  instruments: ['financinginstruments', 'financinginstrument', 'instruments', 'instrument', 'financingtype', 'fundingtype'],
  minimumFunding: ['minimumfundingkes', 'minimumfunding', 'minfunding', 'minimum', 'min', 'minimumamount', 'minticket'],
  maximumFunding: ['maximumfundingkes', 'maximumfunding', 'maxfunding', 'maximum', 'max', 'maximumamount', 'maxticket'],
  preferredSectors: ['preferredsectors', 'sectors', 'sector', 'focussectors', 'focussector'],
  geographicCoverage: ['geographiccoverage', 'coverage', 'geography', 'regions', 'region'],
  securityRequirements: ['securityrequirements', 'security', 'collateral'],
  applicationProcess: ['applicationprocess', 'process', 'howtoapply'],
  applicationWindow: ['applicationwindow', 'window', 'status', 'applicationstatus'],
  source: ['source', 'datasource'],
  notes: ['notes', 'note', 'comments', 'remarks'],
}

const normalise = (value: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

const cell = (value: unknown) =>
  value === null || value === undefined ? '' : String(value).trim()

function matchCategory(raw: string): FunderCategory | null {
  const value = raw.trim().toLowerCase()
  if (!value) return null
  const exact = funderCategories.find((c) => c.toLowerCase() === value)
  if (exact) return exact
  if (/micro|mfi|sacco/.test(value)) return 'Microfinance institution'
  if (/development|dfi/.test(value)) return 'Development finance institution'
  if (/impact/.test(value)) return 'Impact investment fund'
  if (/venture|\bvc\b/.test(value)) return 'Venture capital firm'
  if (/angel/.test(value)) return 'Angel investor network'
  if (/donor/.test(value)) return 'Donor programme'
  if (/grant|foundation/.test(value)) return 'Grant body'
  if (/government|public|state/.test(value)) return 'Government financing programme'
  if (/bank/.test(value)) return 'Commercial bank'
  return null
}

function parseInstruments(raw: string): FinancingInstrument[] {
  const found = new Set<FinancingInstrument>()
  const value = raw.toLowerCase()
  if (/debt|loan|credit|lend/.test(value)) found.add('Debt')
  if (/equity|invest/.test(value)) found.add('Equity')
  if (/grant|donat/.test(value)) found.add('Grant')
  return [...found]
}

function parseAmount(raw: string) {
  const text = raw.toLowerCase().replace(/kes|ksh|\s|,/g, '')
  if (!text) return { value: 0, ok: true }
  const match = text.match(/^(\d+(?:\.\d+)?)([kmb])?$/)
  if (!match) return { value: 0, ok: false }
  const multiplier = { k: 1_000, m: 1_000_000, b: 1_000_000_000 }[
    (match[2] ?? '') as 'k' | 'm' | 'b'
  ] ?? 1
  return { value: Math.round(Number(match[1]) * multiplier), ok: true }
}

export type ParsedFunderRow = {
  line: number
  draft: FunderDraft
  errors: string[]
  warnings: string[]
  duplicate: boolean
}

export type FunderImportResult = {
  rows: ParsedFunderRow[]
  fatal?: string
  detectedColumns: string[]
}

export function parseFunderRows(
  table: unknown[][],
  existingNames: string[],
): FunderImportResult {
  const rows = table.filter((row) => row.some((value) => cell(value) !== ''))
  if (rows.length === 0) {
    return { rows: [], fatal: 'The file is empty.', detectedColumns: [] }
  }

  const headers = rows[0].map(normalise)
  const detectedColumns = rows[0].map(cell).filter(Boolean)
  const columnOf = (field: Field) =>
    headers.findIndex((header) => header && headerAliases[field].includes(header))
  const columns = Object.fromEntries(
    (Object.keys(headerAliases) as Field[]).map((field) => [field, columnOf(field)]),
  ) as Record<Field, number>

  if (columns.name < 0) {
    return {
      rows: [],
      detectedColumns,
      fatal:
        'No "Funder name" column found. Use the first row for column headings and include a Funder name column (download the template to see the layout).',
    }
  }

  const get = (row: unknown[], field: Field) =>
    columns[field] >= 0 ? cell(row[columns[field]]) : ''

  const seen = new Set(existingNames.map((name) => name.trim().toLowerCase()))
  const today = localToday()

  const parsed = rows.slice(1).map((row, index): ParsedFunderRow => {
    const errors: string[] = []
    const warnings: string[] = []
    const name = get(row, 'name')
    if (!name) errors.push('Funder name is missing')

    const rawCategory = get(row, 'category')
    let category = matchCategory(rawCategory)
    if (!category) {
      category = 'Commercial bank'
      warnings.push(
        rawCategory
          ? `Category “${rawCategory}” not recognised, set to Commercial bank`
          : 'No category given, set to Commercial bank',
      )
    }

    const rawInstruments = get(row, 'instruments')
    let financingInstruments = parseInstruments(rawInstruments)
    if (financingInstruments.length === 0) {
      financingInstruments = ['Debt']
      warnings.push(
        rawInstruments
          ? `Instruments “${rawInstruments}” not recognised, set to Debt`
          : 'No financing instruments given, set to Debt',
      )
    }

    const min = parseAmount(get(row, 'minimumFunding'))
    const max = parseAmount(get(row, 'maximumFunding'))
    if (!min.ok) warnings.push('Minimum funding is not a number, set to 0')
    if (!max.ok) warnings.push('Maximum funding is not a number, set to 0')
    if (max.value > 0 && min.value > max.value) {
      warnings.push('Minimum funding is higher than maximum funding')
    }

    const rawWindow = get(row, 'applicationWindow').toLowerCase()
    const applicationWindow: FunderDraft['applicationWindow'] = rawWindow.startsWith('open')
      ? 'Open'
      : rawWindow.startsWith('clos')
        ? 'Closed'
        : 'Rolling'

    const key = name.toLowerCase()
    const duplicate = Boolean(name) && seen.has(key)
    if (name) seen.add(key)

    return {
      line: index + 2,
      errors,
      warnings,
      duplicate,
      draft: {
        name,
        category,
        country: get(row, 'country') || 'Kenya',
        website: get(row, 'website'),
        contactPerson: get(row, 'contactPerson'),
        email: get(row, 'email'),
        phone: get(row, 'phone'),
        financingInstruments,
        minimumFunding: min.value,
        maximumFunding: max.value,
        preferredSectors: get(row, 'preferredSectors'),
        geographicCoverage: get(row, 'geographicCoverage') || 'Kenya',
        securityRequirements: get(row, 'securityRequirements'),
        applicationProcess: get(row, 'applicationProcess'),
        applicationWindow,
        lastVerified: today,
        source: get(row, 'source') || 'Excel import',
        notes: get(row, 'notes'),
      },
    }
  })

  return { rows: parsed, detectedColumns }
}

/** Minimal CSV reader (quotes, commas, line breaks, BOM) so .csv exports work too. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const input = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        quoted = false
      } else {
        field += char
      }
    } else if (char === '"') {
      quoted = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

export function funderTemplateCsv() {
  const quote = (value: string) =>
    /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
  return `\uFEFF${[funderTemplateHeaders, funderTemplateExample]
    .map((row) => row.map(quote).join(','))
    .join('\r\n')}\r\n`
}
