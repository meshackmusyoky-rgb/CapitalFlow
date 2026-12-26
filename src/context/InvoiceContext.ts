import { createContext } from 'react'
import type { Invoice, InvoiceDraft } from '../types/models'

export type InvoiceContextValue = {
  invoices: Invoice[]
  createInvoice: (draft: InvoiceDraft) => Invoice
  updateInvoice: (invoiceId: string, draft: InvoiceDraft) => void
  deleteInvoice: (invoiceId: string) => void
}

export const InvoiceContext = createContext<
  InvoiceContextValue | undefined
>(undefined)
