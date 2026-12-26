import { createContext } from 'react'
import type { Organization, User } from '../types/models'

export type DemoSessionValue = {
  isAuthenticated: boolean
  activeOrganization: Organization
  organizations: Organization[]
  user: User
  signIn: () => void
  signOut: () => void
  switchOrganization: (organizationId: string) => void
  updateOrganization: (organizationId: string, updates: Partial<Organization>) => void
}

export const DemoSessionContext = createContext<
  DemoSessionValue | undefined
>(undefined)
