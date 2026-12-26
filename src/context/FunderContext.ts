import { createContext } from 'react'
import type {
  Funder,
  FunderDraft,
  FunderProduct,
  FunderProductDraft,
} from '../types/models'

export type FunderContextValue = {
  funders: Funder[]
  products: FunderProduct[]
  createFunder: (draft: FunderDraft) => Funder
  importFunders: (drafts: FunderDraft[]) => Funder[]
  updateFunder: (funderId: string, draft: FunderDraft) => void
  deleteFunder: (funderId: string) => void
  createProduct: (draft: FunderProductDraft) => FunderProduct
  updateProduct: (productId: string, draft: FunderProductDraft) => void
  deleteProduct: (productId: string) => void
}

export const FunderContext = createContext<FunderContextValue | undefined>(
  undefined,
)
