import {
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { demoFunderProducts, demoFunders } from '../data/funders'
import type {
  Funder,
  FunderDraft,
  FunderProduct,
  FunderProductDraft,
} from '../types/models'
import {
  FunderContext,
  type FunderContextValue,
} from './FunderContext'
import { useDemoSession } from './useDemoSession'

const FUNDER_STORAGE_KEY = 'capitalflow.funders.v1'
const PRODUCT_STORAGE_KEY = 'capitalflow.funder-products.v1'

type FunderStore = Record<string, Funder[]>
type ProductStore = Record<string, FunderProduct[]>

function readStore<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored) as T
    }
  } catch {
    // Browser-local demo data remains available in memory.
  }
  return fallback
}

function createInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function FunderProvider({ children }: PropsWithChildren) {
  const { activeOrganization } = useDemoSession()
  const [funderStore, setFunderStore] = useState<FunderStore>(() =>
    readStore(FUNDER_STORAGE_KEY, { northstar: demoFunders }),
  )
  const [productStore, setProductStore] = useState<ProductStore>(() =>
    readStore(PRODUCT_STORAGE_KEY, { northstar: demoFunderProducts }),
  )

  const funders = useMemo(
    () => funderStore[activeOrganization.id] ?? [],
    [activeOrganization.id, funderStore],
  )
  const products = useMemo(
    () => productStore[activeOrganization.id] ?? [],
    [activeOrganization.id, productStore],
  )

  const value = useMemo<FunderContextValue>(() => {
    const saveFunders = (nextStore: FunderStore) => {
      setFunderStore(nextStore)
      try {
        window.localStorage.setItem(
          FUNDER_STORAGE_KEY,
          JSON.stringify(nextStore),
        )
      } catch {
        // Keep working with in-memory demo state.
      }
    }
    const saveProducts = (nextStore: ProductStore) => {
      setProductStore(nextStore)
      try {
        window.localStorage.setItem(
          PRODUCT_STORAGE_KEY,
          JSON.stringify(nextStore),
        )
      } catch {
        // Keep working with in-memory demo state.
      }
    }

    return {
      funders,
      products,
      createFunder: (draft: FunderDraft) => {
        const funder: Funder = {
          ...draft,
          id: `funder-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          initials: createInitials(draft.name),
          createdAt: new Date().toISOString(),
          updatedAt: 'Today',
        }
        saveFunders({
          ...funderStore,
          [activeOrganization.id]: [
            funder,
            ...(funderStore[activeOrganization.id] ?? []),
          ],
        })
        return funder
      },
      importFunders: (drafts: FunderDraft[]) => {
        const stamp = Date.now()
        const created: Funder[] = drafts.map((draft, index) => ({
          ...draft,
          id: `funder-${stamp}-${index}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          initials: createInitials(draft.name),
          createdAt: new Date().toISOString(),
          updatedAt: 'Today',
        }))
        saveFunders({
          ...funderStore,
          [activeOrganization.id]: [
            ...created,
            ...(funderStore[activeOrganization.id] ?? []),
          ],
        })
        return created
      },
      updateFunder: (funderId: string, draft: FunderDraft) => {
        const current = funderStore[activeOrganization.id] ?? []
        saveFunders({
          ...funderStore,
          [activeOrganization.id]: current.map((funder) =>
            funder.id === funderId
              ? {
                  ...funder,
                  ...draft,
                  initials: createInitials(draft.name),
                  updatedAt: 'Today',
                }
              : funder,
          ),
        })
      },
      deleteFunder: (funderId: string) => {
        const current = funderStore[activeOrganization.id] ?? []
        saveFunders({
          ...funderStore,
          [activeOrganization.id]: current.filter(
            (funder) => funder.id !== funderId,
          ),
        })
        const currentProducts =
          productStore[activeOrganization.id] ?? []
        saveProducts({
          ...productStore,
          [activeOrganization.id]: currentProducts.filter(
            (product) => product.funderId !== funderId,
          ),
        })
      },
      createProduct: (draft: FunderProductDraft) => {
        const product: FunderProduct = {
          ...draft,
          id: `product-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          organizationId: activeOrganization.id,
          createdAt: new Date().toISOString(),
          updatedAt: 'Today',
        }
        saveProducts({
          ...productStore,
          [activeOrganization.id]: [
            ...(productStore[activeOrganization.id] ?? []),
            product,
          ],
        })
        return product
      },
      updateProduct: (productId: string, draft: FunderProductDraft) => {
        const current = productStore[activeOrganization.id] ?? []
        saveProducts({
          ...productStore,
          [activeOrganization.id]: current.map((product) =>
            product.id === productId
              ? { ...product, ...draft, updatedAt: 'Today' }
              : product,
          ),
        })
      },
      deleteProduct: (productId: string) => {
        const current = productStore[activeOrganization.id] ?? []
        saveProducts({
          ...productStore,
          [activeOrganization.id]: current.filter(
            (product) => product.id !== productId,
          ),
        })
      },
    }
  }, [
    activeOrganization.id,
    funderStore,
    funders,
    productStore,
    products,
  ])

  return (
    <FunderContext.Provider value={value}>
      {children}
    </FunderContext.Provider>
  )
}
