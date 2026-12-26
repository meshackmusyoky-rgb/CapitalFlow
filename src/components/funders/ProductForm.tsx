import { useState, type FormEvent } from 'react'
import type { FinancingInstrument, FunderProduct, FunderProductDraft } from '../../types/models'
import { Icon } from '../Icon'

type Props = {
  funderId: string
  product?: FunderProduct
  onCancel: () => void
  onSubmit: (draft: FunderProductDraft) => void
}

export function ProductForm({ funderId, product, onCancel, onSubmit }: Props) {
  const [draft, setDraft] = useState<FunderProductDraft>(
    product
      ? {
          funderId: product.funderId,
          name: product.name,
          instrument: product.instrument,
          minimumFunding: product.minimumFunding,
          maximumFunding: product.maximumFunding,
          repaymentPeriod: product.repaymentPeriod,
          interestRate: product.interestRate,
          eligibility: product.eligibility,
          applicationNotes: product.applicationNotes,
        }
      : {
          funderId,
          name: '',
          instrument: 'Debt',
          minimumFunding: 0,
          maximumFunding: 0,
          repaymentPeriod: '',
          interestRate: '',
          eligibility: '',
          applicationNotes: '',
        },
  )

  const update = <K extends keyof FunderProductDraft>(field: K, value: FunderProductDraft[K]) =>
    setDraft((current) => ({ ...current, [field]: value }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(draft)
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card funder-form-modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
        <div className="modal-heading">
          <div><span className="eyebrow">FUNDER PRODUCT</span><h2 id="product-form-title">{product ? 'Edit product' : 'Add funding product'}</h2></div>
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Close product form"><Icon name="close" /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid product-form-grid">
            <label><span>Product name *</span><input value={draft.name} onChange={(event) => update('name', event.target.value)} required /></label>
            <label><span>Instrument *</span><select value={draft.instrument} onChange={(event) => update('instrument', event.target.value as FinancingInstrument)}><option>Debt</option><option>Equity</option><option>Grant</option></select></label>
            <label><span>Minimum funding (KES)</span><input type="number" min="0" value={draft.minimumFunding} onChange={(event) => update('minimumFunding', Number(event.target.value))} /></label>
            <label><span>Maximum funding (KES)</span><input type="number" min="0" value={draft.maximumFunding} onChange={(event) => update('maximumFunding', Number(event.target.value))} /></label>
            <label><span>Repayment period</span><input value={draft.repaymentPeriod} onChange={(event) => update('repaymentPeriod', event.target.value)} /></label>
            <label><span>Interest / pricing</span><input value={draft.interestRate} onChange={(event) => update('interestRate', event.target.value)} /></label>
            <label className="form-grid-full"><span>Eligibility criteria</span><textarea rows={3} value={draft.eligibility} onChange={(event) => update('eligibility', event.target.value)} /></label>
            <label className="form-grid-full"><span>Application notes</span><textarea rows={3} value={draft.applicationNotes} onChange={(event) => update('applicationNotes', event.target.value)} /></label>
          </div>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button type="submit" className="primary-button">{product ? 'Save product' : 'Add product'}</button></div>
        </form>
      </section>
    </div>
  )
}
