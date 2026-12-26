import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useClients } from '../../context/useClients'
import type { Client, ClientDraft, ClientStatus } from '../../types/models'
import { Icon } from '../Icon'
import { ClientDetails } from './ClientDetails'
import { ClientForm } from './ClientForm'

type FormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; client: Client }

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

export function ClientManagement() {
  const { clients, createClient, updateClient, deleteClient } = useClients()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useSeededQuery()
  const [statusFilter, setStatusFilter] = useState<'All' | ClientStatus>('All')
  const [formMode, setFormMode] = useState<FormMode>(
    searchParams.get('action') === 'new'
      ? { type: 'create' }
      : { type: 'closed' },
  )
  const [selectedClient, setSelectedClient] = useState<Client | undefined>()

  const visibleClients = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return clients.filter((client) => {
      const matchesStatus =
        statusFilter === 'All' || client.status === statusFilter
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [
          client.name,
          client.clientNumber,
          client.sector,
          client.location,
          client.contactName,
        ].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        )
      return matchesStatus && matchesQuery
    })
  }, [clients, query, statusFilter])

  const closeForm = () => {
    setFormMode({ type: 'closed' })
    if (searchParams.get('action') === 'new') {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('action')
      setSearchParams(nextParams, { replace: true })
    }
  }

  const submitForm = (draft: ClientDraft) => {
    if (formMode.type === 'edit') {
      updateClient(formMode.client.id, draft)
    } else {
      createClient(draft)
    }
    closeForm()
  }

  const removeSelectedClient = () => {
    if (!selectedClient) {
      return
    }

    if (
      window.confirm(`Delete ${selectedClient.name}? This cannot be undone.`)
    ) {
      deleteClient(selectedClient.id)
      setSelectedClient(undefined)
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">CLIENT RELATIONSHIP MANAGEMENT</span>
          <h1>Client Management</h1>
          <p>Register, search and maintain your SME client profiles.</p>
        </div>
        <button
          className="primary-button"
          onClick={() => setFormMode({ type: 'create' })}
        >
          <Icon name="plus" size={18} /> Add new client
        </button>
      </div>

      <section className="client-summary" aria-label="Client summary">
        <div>
          <span>Total clients</span>
          <strong>{clients.length}</strong>
        </div>
        <div>
          <span>Active</span>
          <strong>
            {clients.filter((client) => client.status === 'Active').length}
          </strong>
        </div>
        <div>
          <span>Assessing</span>
          <strong>
            {clients.filter((client) => client.status === 'Assessing').length}
          </strong>
        </div>
      </section>

      <section className="card client-register">
        <div className="client-toolbar">
          <div className="client-search">
            <Icon name="search" size={18} />
            <input
              aria-label="Search clients"
              placeholder="Search name, ID, sector or contact..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <label className="status-filter">
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as 'All' | ClientStatus)
              }
            >
              <option value="All">All statuses</option>
              <option value="Lead">Lead</option>
              <option value="Registered">Registered</option>
              <option value="Assessing">Assessing</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>

        <div className="client-list-head">
          <span>CLIENT</span>
          <span>SECTOR / LOCATION</span>
          <span>FUNDING NEED</span>
          <span>STATUS</span>
          <span>ACTIONS</span>
        </div>

        {visibleClients.length === 0 ? (
          <div className="empty-state">
            <span className="placeholder-icon">
              <Icon name="users" size={24} />
            </span>
            <strong>No clients found</strong>
            <p>Adjust your search or register a new client profile.</p>
          </div>
        ) : (
          visibleClients.map((client) => (
            <div className="client-list-row" key={client.id}>
              <span className="client-name">
                <span className="client-avatar">{client.initials}</span>
                <span>
                  <strong>{client.name}</strong>
                  <small>{client.clientNumber}</small>
                </span>
              </span>
              <span>
                <strong>{client.sector}</strong>
                <small>{client.location}</small>
              </span>
              <span>
                <strong>{formatCurrency(client.fundingAmount)}</strong>
                <small>{client.instrument || 'Instrument not specified'}</small>
              </span>
              <span>
                <small className={`status ${client.status.toLowerCase()}`}>
                  {client.status}
                </small>
              </span>
              <span className="row-actions">
                <button
                  type="button"
                  onClick={() => setSelectedClient(client)}
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => setFormMode({ type: 'edit', client })}
                >
                  Edit
                </button>
              </span>
            </div>
          ))
        )}
      </section>

      {formMode.type !== 'closed' && (
        <ClientForm
          client={formMode.type === 'edit' ? formMode.client : undefined}
          onCancel={closeForm}
          onSubmit={submitForm}
        />
      )}

      {selectedClient && (
        <ClientDetails
          client={selectedClient}
          onClose={() => setSelectedClient(undefined)}
          onEdit={() => {
            setFormMode({ type: 'edit', client: selectedClient })
            setSelectedClient(undefined)
          }}
          onDelete={removeSelectedClient}
        />
      )}
    </>
  )
}
