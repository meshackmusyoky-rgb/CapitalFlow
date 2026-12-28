import { toSafeUrl } from '../../utils/safeUrl'
import { useSeededQuery } from '../../hooks/useSeededQuery'
import { useMemo, useState } from 'react'
import { useFunders } from '../../context/useFunders'
import type {
  Funder,
  FunderCategory,
  FunderDraft,
  FunderProduct,
  FunderProductDraft,
} from '../../types/models'
import { Icon } from '../Icon'
import { FunderForm } from './FunderForm'
import { FunderImport } from './FunderImport'
import { ProductForm } from './ProductForm'

type FunderFormMode =
  | { type: 'closed' }
  | { type: 'create' }
  | { type: 'edit'; funder: Funder }

type ProductFormMode =
  | { type: 'closed' }
  | { type: 'create'; funderId: string }
  | { type: 'edit'; product: FunderProduct }

function formatCurrency(value: number) {
  if (value === 0) return 'Not specified'
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(value)
}

export function FunderManagement() {
  const {
    funders,
    products,
    createFunder,
    importFunders,
    updateFunder,
    deleteFunder,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useFunders()
  const [query, setQuery] = useSeededQuery()
  const [tab, setTab] = useState<'directory' | 'import'>('directory')
  const [category, setCategory] = useState<'All' | FunderCategory>('All')
  const [funderForm, setFunderForm] = useState<FunderFormMode>({ type: 'closed' })
  const [productForm, setProductForm] = useState<ProductFormMode>({ type: 'closed' })
  const [selectedFunderId, setSelectedFunderId] = useState<string | undefined>(
    funders[0]?.id,
  )

  const visibleFunders = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return funders.filter((funder) => {
      const matchesCategory = category === 'All' || funder.category === category
      const matchesQuery =
        !normalized ||
        [funder.name, funder.category, funder.country, funder.contactPerson]
          .some((value) => value.toLowerCase().includes(normalized))
      return matchesCategory && matchesQuery
    })
  }, [category, funders, query])

  const selectedFunder =
    funders.find((funder) => funder.id === selectedFunderId) ??
    visibleFunders[0]
  const selectedProducts = products.filter(
    (product) => product.funderId === selectedFunder?.id,
  )

  const submitFunder = (draft: FunderDraft) => {
    if (funderForm.type === 'edit') {
      updateFunder(funderForm.funder.id, draft)
    } else {
      const funder = createFunder(draft)
      setSelectedFunderId(funder.id)
    }
    setFunderForm({ type: 'closed' })
  }

  const submitProduct = (draft: FunderProductDraft) => {
    if (productForm.type === 'edit') {
      updateProduct(productForm.product.id, draft)
    } else {
      createProduct(draft)
    }
    setProductForm({ type: 'closed' })
  }

  const removeFunder = (funder: Funder) => {
    if (window.confirm(`Delete ${funder.name} and its products? This cannot be undone.`)) {
      deleteFunder(funder.id)
      setSelectedFunderId(undefined)
    }
  }

  return (
    <>
      <div className="page-heading client-page-heading">
        <div>
          <span className="eyebrow">FINANCIAL INSTITUTIONS</span>
          <h1>Funders Directory</h1>
          <p>Manage funder profiles and their individual financing products.</p>
        </div>
        <button className="primary-button" onClick={() => setFunderForm({ type: 'create' })}>
          <Icon name="plus" size={18} /> Register funder
        </button>
      </div>

      <section className="client-summary assessment-summary" aria-label="Funder summary">
        <div><span>Total funders</span><strong>{funders.length}</strong></div>
        <div><span>Funding products</span><strong>{products.length}</strong></div>
        <div><span>Open / rolling</span><strong>{funders.filter((funder) => funder.applicationWindow !== 'Closed').length}</strong></div>
      </section>

      <div className="page-tabs" role="tablist" aria-label="Funders sections">
        <button type="button" role="tab" aria-selected={tab === 'directory'} className={tab === 'directory' ? 'active' : ''} onClick={() => setTab('directory')}>
          Directory
        </button>
        <button type="button" role="tab" aria-selected={tab === 'import'} className={tab === 'import' ? 'active' : ''} onClick={() => setTab('import')}>
          Import from Excel
        </button>
      </div>

      {tab === 'import' && (
        <FunderImport
          existingNames={funders.map((funder) => funder.name)}
          onImport={(drafts) => {
            const created = importFunders(drafts)
            setSelectedFunderId(created[0]?.id)
            setTab('directory')
          }}
        />
      )}

      <div className="funder-layout" hidden={tab !== 'directory'}>
        <section className="card funder-list-panel">
          <div className="client-toolbar funder-toolbar">
            <div className="client-search">
              <Icon name="search" size={18} />
              <input aria-label="Search funders" placeholder="Search funder, contact or country..." value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <select aria-label="Funder category" value={category} onChange={(event) => setCategory(event.target.value as 'All' | FunderCategory)}>
              <option value="All">All categories</option>
              <option>Commercial bank</option>
              <option>Microfinance institution</option>
              <option>Development finance institution</option>
              <option>Impact investment fund</option>
              <option>Venture capital firm</option>
              <option>Angel investor network</option>
              <option>Grant body</option>
              <option>Donor programme</option>
              <option>Government financing programme</option>
            </select>
          </div>

          <div className="funder-list">
            {visibleFunders.length === 0 ? (
              <div className="empty-state"><span className="placeholder-icon"><Icon name="building" size={24} /></span><strong>No funders found</strong><p>Adjust the search or register a funder.</p></div>
            ) : visibleFunders.map((funder) => (
              <button
                type="button"
                key={funder.id}
                className={`funder-list-item ${selectedFunder?.id === funder.id ? 'selected' : ''}`}
                onClick={() => setSelectedFunderId(funder.id)}
              >
                <span className="client-avatar funder-avatar">{funder.initials}</span>
                <span><strong>{funder.name}</strong><small>{funder.category}</small></span>
                <span className={`window-status ${funder.applicationWindow.toLowerCase()}`}>{funder.applicationWindow}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card funder-details-panel">
          {!selectedFunder ? (
            <div className="empty-state"><span className="placeholder-icon"><Icon name="building" size={24} /></span><strong>Select a funder</strong><p>Choose a funder to review profile and products.</p></div>
          ) : (
            <>
              <div className="funder-details-heading">
                <div className="details-title">
                  <span className="client-avatar large">{selectedFunder.initials}</span>
                  <div><span className="eyebrow">{selectedFunder.category}</span><h2>{selectedFunder.name}</h2></div>
                </div>
                <div className="funder-actions">
                  <button type="button" className="secondary-button" onClick={() => setFunderForm({ type: 'edit', funder: selectedFunder })}>Edit</button>
                  <button type="button" className="danger-button" onClick={() => removeFunder(selectedFunder)}>Delete</button>
                </div>
              </div>

              <div className="funder-profile-grid">
                <div><span>Country</span><strong>{selectedFunder.country}</strong></div>
                <div><span>Contact</span><strong>{selectedFunder.contactPerson || 'Not provided'}</strong></div>
                <div><span>Ticket size</span><strong>{formatCurrency(selectedFunder.minimumFunding)} – {formatCurrency(selectedFunder.maximumFunding)}</strong></div>
                <div><span>Window</span><strong>{selectedFunder.applicationWindow}</strong></div>
                <div><span>Website</span>{toSafeUrl(selectedFunder.website) ? <a href={toSafeUrl(selectedFunder.website) ?? undefined} target="_blank" rel="noopener noreferrer">Official website</a> : <strong>{selectedFunder.website ? selectedFunder.website : 'Not provided'}</strong>}</div>
                <div><span>Last verified</span><strong>{selectedFunder.lastVerified || 'Not recorded'}</strong></div>
              </div>

              <div className="funder-profile-text">
                <div><span>Preferred sectors</span><p>{selectedFunder.preferredSectors || 'Not specified'}</p></div>
                <div><span>Geographic coverage</span><p>{selectedFunder.geographicCoverage || 'Not specified'}</p></div>
                <div><span>Security requirements</span><p>{selectedFunder.securityRequirements || 'Not specified'}</p></div>
                <div><span>Application process</span><p>{selectedFunder.applicationProcess || 'Not specified'}</p></div>
              </div>

              <div className="funder-products-heading">
                <div><h3>Funder products</h3><p>Separate financing products offered by this institution</p></div>
                <button type="button" className="secondary-button" onClick={() => setProductForm({ type: 'create', funderId: selectedFunder.id })}><Icon name="plus" size={15} /> Add product</button>
              </div>
              <div className="product-list">
                {selectedProducts.length === 0 ? (
                  <div className="empty-product">No products recorded for this funder.</div>
                ) : selectedProducts.map((product) => (
                  <article className="product-card" key={product.id}>
                    <div><span className="product-instrument">{product.instrument}</span><h4>{product.name}</h4></div>
                    <div className="product-meta">
                      <span><small>Ticket size</small><strong>{formatCurrency(product.minimumFunding)} – {formatCurrency(product.maximumFunding)}</strong></span>
                      <span><small>Repayment</small><strong>{product.repaymentPeriod || 'Not specified'}</strong></span>
                      <span><small>Pricing</small><strong>{product.interestRate || 'Not specified'}</strong></span>
                    </div>
                    <p>{product.eligibility || 'No eligibility criteria recorded.'}</p>
                    <div className="product-actions">
                      <button type="button" onClick={() => setProductForm({ type: 'edit', product })}>Edit</button>
                      <button type="button" onClick={() => { if (window.confirm(`Delete ${product.name}?`)) deleteProduct(product.id) }}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {funderForm.type !== 'closed' && <FunderForm funder={funderForm.type === 'edit' ? funderForm.funder : undefined} onCancel={() => setFunderForm({ type: 'closed' })} onSubmit={submitFunder} />}
      {productForm.type !== 'closed' && <ProductForm funderId={productForm.type === 'create' ? productForm.funderId : productForm.product.funderId} product={productForm.type === 'edit' ? productForm.product : undefined} onCancel={() => setProductForm({ type: 'closed' })} onSubmit={submitProduct} />}
    </>
  )
}
