import { useState, type FormEvent } from 'react'
import type {
  FinancingInstrument,
  Funder,
  FunderCategory,
  FunderDraft,
} from '../../types/models'
import { Icon } from '../Icon'

type Props = {
  funder?: Funder
  onCancel: () => void
  onSubmit: (draft: FunderDraft) => void
}

const categories: FunderCategory[] = [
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

export function FunderForm({ funder, onCancel, onSubmit }: Props) {
  const [draft, setDraft] = useState<FunderDraft>(
    funder
      ? {
          name: funder.name,
          category: funder.category,
          country: funder.country,
          website: funder.website,
          contactPerson: funder.contactPerson,
          email: funder.email,
          phone: funder.phone,
          financingInstruments: funder.financingInstruments,
          minimumFunding: funder.minimumFunding,
          maximumFunding: funder.maximumFunding,
          preferredSectors: funder.preferredSectors,
          geographicCoverage: funder.geographicCoverage,
          securityRequirements: funder.securityRequirements,
          applicationProcess: funder.applicationProcess,
          applicationWindow: funder.applicationWindow,
          lastVerified: funder.lastVerified,
          source: funder.source,
          notes: funder.notes,
        }
      : {
          name: '',
          category: 'Commercial bank',
          country: 'Kenya',
          website: '',
          contactPerson: '',
          email: '',
          phone: '',
          financingInstruments: ['Debt'],
          minimumFunding: 0,
          maximumFunding: 0,
          preferredSectors: '',
          geographicCoverage: 'Kenya',
          securityRequirements: '',
          applicationProcess: '',
          applicationWindow: 'Rolling',
          lastVerified: '2026-12-16',
          source: '',
          notes: '',
        },
  )

  const update = <K extends keyof FunderDraft>(
    field: K,
    value: FunderDraft[K],
  ) => setDraft((current) => ({ ...current, [field]: value }))

  const toggleInstrument = (instrument: FinancingInstrument) => {
    const exists = draft.financingInstruments.includes(instrument)
    update(
      'financingInstruments',
      exists
        ? draft.financingInstruments.filter((item) => item !== instrument)
        : [...draft.financingInstruments, instrument],
    )
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (draft.financingInstruments.length === 0) {
      return
    }
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card funder-form-modal" role="dialog" aria-modal="true" aria-labelledby="funder-form-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">FUNDER REGISTER</span>
            <h2 id="funder-form-title">{funder ? 'Edit funder' : 'Register funder'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Close funder form">
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-section">
            <h3>Funder profile</h3>
            <div className="form-grid">
              <label><span>Funder name *</span><input value={draft.name} onChange={(event) => update('name', event.target.value)} required /></label>
              <label><span>Category *</span><select value={draft.category} onChange={(event) => update('category', event.target.value as FunderCategory)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label><span>Country *</span><input value={draft.country} onChange={(event) => update('country', event.target.value)} required /></label>
              <label><span>Website</span><input type="url" value={draft.website} onChange={(event) => update('website', event.target.value)} /></label>
              <label className="form-grid-full"><span>Financing instruments *</span><div className="instrument-options">{(['Debt', 'Equity', 'Grant'] as FinancingInstrument[]).map((instrument) => <label key={instrument} className="instrument-option"><input type="checkbox" checked={draft.financingInstruments.includes(instrument)} onChange={() => toggleInstrument(instrument)} /><span>{instrument}</span></label>)}</div></label>
            </div>
          </div>
          <div className="form-section">
            <h3>Relationship contact</h3>
            <div className="form-grid">
              <label><span>Contact person</span><input value={draft.contactPerson} onChange={(event) => update('contactPerson', event.target.value)} /></label>
              <label><span>Email</span><input type="email" value={draft.email} onChange={(event) => update('email', event.target.value)} /></label>
              <label><span>Phone</span><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} /></label>
              <label><span>Application window</span><select value={draft.applicationWindow} onChange={(event) => update('applicationWindow', event.target.value as FunderDraft['applicationWindow'])}><option value="Open">Open</option><option value="Rolling">Rolling</option><option value="Closed">Closed</option></select></label>
            </div>
          </div>
          <div className="form-section">
            <h3>Funding profile</h3>
            <div className="form-grid">
              <label><span>Minimum funding (KES)</span><input type="number" min="0" value={draft.minimumFunding} onChange={(event) => update('minimumFunding', Number(event.target.value))} /></label>
              <label><span>Maximum funding (KES)</span><input type="number" min="0" value={draft.maximumFunding} onChange={(event) => update('maximumFunding', Number(event.target.value))} /></label>
              <label><span>Preferred sectors</span><input value={draft.preferredSectors} onChange={(event) => update('preferredSectors', event.target.value)} /></label>
              <label><span>Geographic coverage</span><input value={draft.geographicCoverage} onChange={(event) => update('geographicCoverage', event.target.value)} /></label>
              <label className="form-grid-full"><span>Security requirements</span><textarea rows={2} value={draft.securityRequirements} onChange={(event) => update('securityRequirements', event.target.value)} /></label>
              <label className="form-grid-full"><span>Application process</span><textarea rows={2} value={draft.applicationProcess} onChange={(event) => update('applicationProcess', event.target.value)} /></label>
            </div>
          </div>
          <div className="form-section">
            <h3>Verification</h3>
            <div className="form-grid">
              <label><span>Last verified</span><input type="date" value={draft.lastVerified} onChange={(event) => update('lastVerified', event.target.value)} /></label>
              <label><span>Source</span><input value={draft.source} onChange={(event) => update('source', event.target.value)} /></label>
              <label className="form-grid-full"><span>Private relationship notes</span><textarea rows={2} value={draft.notes} onChange={(event) => update('notes', event.target.value)} /></label>
            </div>
          </div>
          {draft.financingInstruments.length === 0 && <div className="weight-warning" role="alert">Select at least one financing instrument.</div>}
          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
            <button type="submit" className="primary-button" disabled={draft.financingInstruments.length === 0}>{funder ? 'Save funder' : 'Register funder'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
