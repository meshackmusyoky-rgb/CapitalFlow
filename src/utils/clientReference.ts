import type { Client } from '../types/models'

/** Lindok Capital, Access to Finance business line. Change here to re-brand every reference. */
export const CLIENT_REFERENCE_PREFIX = 'LC/A2F'

const monthNames = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
]

const referencePattern = /^LC\/A2F\/([A-Z]{3})-(\d{4})\/(\d{3,})$/

export function isClientReference(value: string) {
  return referencePattern.test(value)
}

function readYearAndMonth(onboarded: string | Date) {
  if (onboarded instanceof Date) {
    return { year: onboarded.getFullYear(), month: onboarded.getMonth() }
  }
  const match = /^(\d{4})-(\d{2})/.exec(onboarded)
  if (match) return { year: Number(match[1]), month: Number(match[2]) - 1 }
  const fallback = new Date(onboarded)
  return Number.isNaN(fallback.getTime())
    ? { year: new Date().getFullYear(), month: new Date().getMonth() }
    : { year: fallback.getFullYear(), month: fallback.getMonth() }
}

/** e.g. LC/A2F/FEB-2026/001 (month and year of onboarding, 3-digit sequence that restarts every year). */
export function formatClientReference(onboarded: string | Date, sequence: number) {
  const { year, month } = readYearAndMonth(onboarded)
  return `${CLIENT_REFERENCE_PREFIX}/${monthNames[month]}-${year}/${String(sequence).padStart(3, '0')}`
}

function usedSequences(clients: Pick<Client, 'clientNumber'>[]) {
  const byYear = new Map<number, number>()
  clients.forEach((client) => {
    const match = referencePattern.exec(client.clientNumber)
    if (!match) return
    const year = Number(match[2])
    byYear.set(year, Math.max(byYear.get(year) ?? 0, Number(match[3])))
  })
  return byYear
}

export function nextClientReference(
  clients: Pick<Client, 'clientNumber'>[],
  onboarded: string | Date = new Date(),
) {
  const { year } = readYearAndMonth(onboarded)
  const sequence = (usedSequences(clients).get(year) ?? 0) + 1
  return formatClientReference(onboarded, sequence)
}

/**
 * Gives every client that still has an older reference (such as CF-NA-0001) a reference in
 * the new format, numbered by onboarding date. References already in the new format are kept.
 */
export function migrateClientReferences<T extends Pick<Client, 'clientNumber' | 'createdAt'>>(
  clients: T[],
): T[] {
  const legacy = clients
    .filter((client) => !isClientReference(client.clientNumber))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  if (legacy.length === 0) return clients

  const highest = usedSequences(clients)
  const assigned = new Map<T, string>()
  legacy.forEach((client) => {
    const { year } = readYearAndMonth(client.createdAt)
    const sequence = (highest.get(year) ?? 0) + 1
    highest.set(year, sequence)
    assigned.set(client, formatClientReference(client.createdAt, sequence))
  })
  return clients.map((client) =>
    assigned.has(client) ? { ...client, clientNumber: assigned.get(client)! } : client,
  )
}
