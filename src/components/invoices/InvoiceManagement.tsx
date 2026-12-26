import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState, type FormEvent } from 'react'
import { useClients } from '../../context/useClients'
import { useInvoices } from '../../context/useInvoices'
import type { Invoice, InvoiceDraft, InvoiceStatus } from '../../types/models'
import { Icon } from '../Icon'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; invoice: Invoice }

const statuses: InvoiceStatus[] = [
  'Draft',
  'Invoiced',
  'Partially paid',
  'Paid',
  'Overdue',
  'Overpaid',
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value: string) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function toDraft(invoice: Invoice): InvoiceDraft {
  const {
    clientId,
    feeType,
    description,
    amountInvoiced,
    invoiceDate,
    dueDate,
    amountReceived,
    dateReceived,
    notes,
  } = invoice
  return {
    clientId,
    feeType,
    description,
    amountInvoiced,
    invoiceDate,
    dueDate,
    amountReceived,
    dateReceived,
    notes,
  }
}

export function InvoiceManagement() {
  const { clients } = useClients()
  const { invoices, createInvoice, updateInvoice, deleteInvoice } =
    useInvoices()
  const [query, setQuery] = useSeededQuery()
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All')
  const [formMode, setFormMode] = useState<FormMode>({ type: 'closed' })
  const [today] = useState(() => new Date().toISOString().slice(0, 10))

  const visibleInvoices = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return invoices.filter((invoice) => {
      const client = clients.find((item) => item.id === invoice.clientId)
      const matchesStatus =
        statusFilter === 'All' || invoice.status === statusFilter
      const matchesQuery =
        !normalized ||
        [
          invoice.invoiceNumber,
          invoice.feeType,
          invoice.description,
          invoice.status,
          client?.name ?? '',
        ].some((value) => value.toLowerCase().includes(normalized))
      return matchesStatus && matchesQuery
    })
  }, [clients, invoices, query, statusFilter])

  const invoiced = invoices.reduce(
    (total, invoice) => total + invoice.amountInvoiced,
    0,
  )
  const received = invoices.reduce(
    (total, invoice) => total + invoice.amountReceived,
    0,
  )
  const outstanding = invoices.reduce(
    (total, invoice) =>
      total +
      Math.max(0, invoice.amountInvoiced - invoice.amountReceived),
    0,
  )
  const overdue = invoices
    .filter(
      (invoice) =>
        invoice.amountReceived < invoice.amountInvoiced &&
        invoice.dueDate &&
        invoice.dueDate < today,
    )
    .reduce(
      (total, invoice) =>
        total + (invoice.amountInvoiced - invoice.amountReceived),
      0,
    )

  const submit = (draft: InvoiceDraft) => {
    if (formMode.type === 'edit') {
      updateInvoice(formMode.invoice.id, draft)
    } else {
      createInvoice(draft)
    }
    setFormMode({ type: 'closed' })
  }

  const removeInvoice = (invoice: Invoice) => {
    if (window.confirm(`Delete ${invoice.invoiceNumber}? This cannot be undone.`)) {
      deleteInvoice(invoice.id)
    }
  }

  const exportCsv = () => {
    const clientById = new Map(clients.map((client) => [client.id, client]))
    const escape = (value: string | number) =>
      `"${String(value).replaceAll('"', '""')}"`
    const rows = [
      ['Invoice', 'Client', 'Fee type', 'Amount invoiced', 'Amount received', 'Outstanding', 'Status', 'Due date'],
      ...visibleInvoices.map((invoice) => [
        invoice.invoiceNumber,
        clientById.get(invoice.clientId)?.name ?? '',
        invoice.feeType,
        invoice.amountInvoiced,
        invoice.amountReceived,
        Math.max(0, invoice.amountInvoiced - invoice.amountReceived),
        invoice.status,
        invoice.dueDate,
      ]),
    ]
    const url = URL.createObjectURL(
      new Blob([rows.map((row) => row.map(escape).join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    const anchor = window.document.createElement('a')
    anchor.href = url
    anchor.download = 'capitalflow-invoices.csv'
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">FEES & REVENUE</span>
          <h1>Invoicing & Payments</h1>
          <p>Manage client invoices, receipts and outstanding fees.</p>
        </div>
        <div className="invoice-heading-actions">
          <button type="button" className="secondary-button" onClick={exportCsv}>
            Export CSV
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => setFormMode({ type: 'create' })}
            disabled={clients.length === 0}
          >
            <Icon name="plus" size={18} /> Create invoice
          </button>
        </div>
      </div>

      <section className="invoice-summary" aria-label="Invoice summary">
        <div><span>Total invoiced</span><strong>{formatCurrency(invoiced)}</strong></div>
        <div><span>Total received</span><strong>{formatCurrency(received)}</strong></div>
        <div><span>Outstanding</span><strong>{formatCurrency(outstanding)}</strong></div>
        <div className="overdue"><span>Overdue</span><strong>{formatCurrency(overdue)}</strong></div>
      </section>

      <section className="card invoice-panel">
        <div className="invoice-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search invoices"
              placeholder="Search invoice, client, fee or status..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            aria-label="Invoice status filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as 'All' | InvoiceStatus)
            }
          >
            <option value="All">All statuses</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <span>{visibleInvoices.length} of {invoices.length} invoices</span>
        </div>

        <div className="invoice-table-scroll" role="region" aria-label="Invoices" tabIndex={0}>
          <table className="invoice-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Fee type</th>
                <th>Amount invoiced</th>
                <th>Invoice date</th>
                <th>Due date</th>
                <th>Received</th>
                <th>Outstanding</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleInvoices.length === 0 ? (
                <tr><td className="invoice-empty" colSpan={10}>
                  {invoices.length === 0
                    ? 'No invoices yet. Create one to start your fee register.'
                    : 'No invoices match the current search or filter.'}
                </td></tr>
              ) : visibleInvoices.map((invoice) => {
                const client = clients.find((item) => item.id === invoice.clientId)
                return (
                  <tr key={invoice.id}>
                    <td><strong>{invoice.invoiceNumber}</strong></td>
                    <td>{client?.name ?? 'Client not in register'}</td>
                    <td>{invoice.feeType}</td>
                    <td>{formatCurrency(invoice.amountInvoiced)}</td>
                    <td>{formatDate(invoice.invoiceDate)}</td>
                    <td>{formatDate(invoice.dueDate)}</td>
                    <td>{formatCurrency(invoice.amountReceived)}</td>
                    <td>{formatCurrency(Math.max(0, invoice.amountInvoiced - invoice.amountReceived))}</td>
                    <td><span className={`invoice-status ${invoice.status.toLowerCase().replaceAll(' ', '-')}`}>{invoice.status}</span></td>
                    <td>
                      <div className="invoice-row-actions">
                        <button type="button" className="secondary-button" onClick={() => setFormMode({ type: 'edit', invoice })}>Edit</button>
                        <button type="button" className="danger-button" onClick={() => removeInvoice(invoice)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {formMode.type !== 'closed' && (
        <InvoiceForm
          invoice={formMode.type === 'edit' ? formMode.invoice : undefined}
          clients={clients}
          onCancel={() => setFormMode({ type: 'closed' })}
          onSubmit={submit}
        />
      )}
    </>
  )
}

function InvoiceForm({
  invoice,
  clients,
  onCancel,
  onSubmit,
}: {
  invoice?: Invoice
  clients: ReturnType<typeof useClients>['clients']
  onCancel: () => void
  onSubmit: (draft: InvoiceDraft) => void
}) {
  const [draft, setDraft] = useState<InvoiceDraft>(
    invoice
      ? toDraft(invoice)
      : {
          clientId: clients[0]?.id ?? '',
          feeType: '',
          description: '',
          amountInvoiced: 0,
          invoiceDate: '',
          dueDate: '',
          amountReceived: 0,
          dateReceived: '',
          notes: '',
        },
  )

  const update = <K extends keyof InvoiceDraft>(
    field: K,
    value: InvoiceDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card invoice-form-modal" role="dialog" aria-modal="true" aria-labelledby="invoice-form-title">
        <div className="modal-heading">
          <div><span className="eyebrow">FEES & REVENUE</span><h2 id="invoice-form-title">{invoice ? 'Edit invoice' : 'Create invoice'}</h2></div>
          <button type="button" className="icon-button" onClick={onCancel} aria-label="Close invoice form"><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Invoice details</h3>
            <div className="form-grid">
              <label><span>Client *</span><select value={draft.clientId} onChange={(event) => update('clientId', event.target.value)} required>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label>
              <label><span>Fee type *</span><input value={draft.feeType} onChange={(event) => update('feeType', event.target.value)} placeholder="e.g. Advisory fee" required /></label>
              <label className="form-grid-full"><span>Description</span><textarea rows={3} value={draft.description} onChange={(event) => update('description', event.target.value)} /></label>
              <label><span>Amount invoiced (KES) *</span><input type="number" min="0" value={draft.amountInvoiced || ''} onChange={(event) => update('amountInvoiced', Number(event.target.value))} required /></label>
              <label><span>Invoice date *</span><input type="date" value={draft.invoiceDate} onChange={(event) => update('invoiceDate', event.target.value)} required /></label>
              <label><span>Due date</span><input type="date" value={draft.dueDate} onChange={(event) => update('dueDate', event.target.value)} /></label>
              <label><span>Amount received (KES)</span><input type="number" min="0" value={draft.amountReceived || ''} onChange={(event) => update('amountReceived', Number(event.target.value))} /></label>
              <label><span>Date received</span><input type="date" value={draft.dateReceived} onChange={(event) => update('dateReceived', event.target.value)} /></label>
              <label className="form-grid-full"><span>Notes</span><textarea rows={2} value={draft.notes} onChange={(event) => update('notes', event.target.value)} /></label>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
            <button type="submit" className="primary-button">{invoice ? 'Save changes' : 'Create invoice'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
