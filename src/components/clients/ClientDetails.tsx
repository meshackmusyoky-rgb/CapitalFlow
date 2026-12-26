import type { Client } from '../../types/models'
import { Icon } from '../Icon'

type ClientDetailsProps = {
  client: Client
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

export function ClientDetails({
  client,
  onClose,
  onEdit,
  onDelete,
}: ClientDetailsProps) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="modal-card client-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-details-title"
      >
        <div className="modal-heading">
          <div className="details-title">
            <span className="client-avatar large">{client.initials}</span>
            <div>
              <span className="eyebrow">{client.clientNumber}</span>
              <h2 id="client-details-title">{client.name}</h2>
            </div>
          </div>
          <button
            className="icon-button"
            type="button"
            onClick={onClose}
            aria-label="Close client details"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="details-content">
          <div className="details-summary">
            <div>
              <span>Status</span>
              <strong className={`status ${client.status.toLowerCase()}`}>
                {client.status}
              </strong>
            </div>
            <div>
              <span>Funding need</span>
              <strong>{formatCurrency(client.fundingAmount)}</strong>
            </div>
            <div>
              <span>Preferred instrument</span>
              <strong>{client.instrument || 'Not specified'}</strong>
            </div>
          </div>

          <div className="details-grid">
            <div>
              <span>Sector</span>
              <strong>{client.sector}</strong>
            </div>
            <div>
              <span>Location</span>
              <strong>{client.location}</strong>
            </div>
            <div>
              <span>Registration number</span>
              <strong>{client.registrationNumber || 'Not provided'}</strong>
            </div>
            <div>
              <span>Primary contact</span>
              <strong>{client.contactName}</strong>
            </div>
            <div>
              <span>Email</span>
              <strong>{client.email}</strong>
            </div>
            <div>
              <span>Phone</span>
              <strong>{client.phone}</strong>
            </div>
          </div>

          <div className="details-block">
            <span>Business description</span>
            <p>{client.description || 'No description provided.'}</p>
          </div>
          <div className="details-block">
            <span>Purpose of funding</span>
            <p>{client.fundingPurpose || 'No funding purpose provided.'}</p>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="danger-button" onClick={onDelete}>
            Delete client
          </button>
          <button type="button" className="primary-button" onClick={onEdit}>
            Edit profile
          </button>
        </div>
      </section>
    </div>
  )
}
