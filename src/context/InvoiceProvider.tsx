import { useMemo, useState, type PropsWithChildren } from 'react'
import type { Invoice, InvoiceDraft, InvoiceStatus } from '../types/models'
import { InvoiceContext, type InvoiceContextValue } from './InvoiceContext'
import { useDemoSession } from './useDemoSession'

const STORAGE_KEY = 'capitalflow.invoices.v1'

type InvoiceStore = Record<string, Invoice[]>

function deriveStatus(invoice: InvoiceDraft, today: string): InvoiceStatus {
  if (invoice.amountReceived > invoice.amountInvoiced) return 'Overpaid'
  if (invoice.amountReceived > 0 && invoice.amountReceived < invoice.amountInvoiced) {
    return invoice.dueDate && invoice.dueDate < today
      ? 'Overdue'
      : 'Partially paid'
  }
  if (invoice.amountReceived >= invoice.amountInvoiced && invoice.amountInvoiced > 0) {
    return 'Paid'
  }
  if (invoice.dueDate && invoice.dueDate < today) return 'Overdue'
  return invoice.invoiceDate ? 'Invoiced' : 'Draft'
}

function readStore(): InvoiceStore {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as InvoiceStore
  } catch {
    // Keep the register usable in memory.
  }
  return {}
}

function createInvoiceNumber(organizationId: string, invoices: Invoice[]) {
  const prefix =
    organizationId === 'northstar'
      ? 'NA'
      : organizationId === 'mavuno'
        ? 'MF'
        : 'AA'
  const highest = invoices.reduce((current, invoice) => {
    const suffix = invoice.invoiceNumber.split('-').at(-1)
    const parsed = suffix ? Number.parseInt(suffix, 10) : 0
    return Number.isNaN(parsed) ? current : Math.max(current, parsed)
  }, 0)
  return `INV-${prefix}-${String(highest + 1).padStart(4, '0')}`
}

export function InvoiceProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [store, setStore] = useState<InvoiceStore>(readStore)
  const invoices = useMemo(
    () => store[activeOrganization.id] ?? [],
    [activeOrganization.id, store],
  )
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  const value = useMemo<InvoiceContextValue>(() => {
    const save = (nextStore: InvoiceStore) => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore))
      setStore(nextStore)
    }
    return {
      invoices,
      createInvoice: (draft: InvoiceDraft) => {
        const now = new Date().toISOString()
        const invoice: Invoice = {
          ...draft,
          id: `invoice-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          organizationId: activeOrganization.id,
          invoiceNumber: createInvoiceNumber(activeOrganization.id, store[activeOrganization.id] ?? []),
          status: deriveStatus(draft, today),
          createdAt: now,
          updatedAt: now,
        }
        save({
          ...store,
          [activeOrganization.id]: [invoice, ...(store[activeOrganization.id] ?? [])],
        })
        return invoice
      },
      updateInvoice: (invoiceId: string, draft: InvoiceDraft) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).map((invoice) =>
            invoice.id === invoiceId
              ? {
                  ...invoice,
                  ...draft,
                  status: deriveStatus(draft, today),
                  updatedAt: new Date().toISOString(),
                }
              : invoice,
          ),
        })
      },
      deleteInvoice: (invoiceId: string) => {
        save({
          ...store,
          [activeOrganization.id]: (store[activeOrganization.id] ?? []).filter(
            (invoice) => invoice.id !== invoiceId,
          ),
        })
      },
    }
  }, [activeOrganization.id, invoices, store, today])

  return (
    <InvoiceContext.Provider value={value}>
      {children}
    </InvoiceContext.Provider>
  )
}
