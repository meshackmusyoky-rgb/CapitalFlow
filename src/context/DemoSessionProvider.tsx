import {
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { demoOrganizations, demoUser } from '../data/demo'
import type { Organization } from '../types/models'
import { writeSession } from '../utils/session'
import {
  DemoSessionContext,
  type DemoSessionValue,
} from './DemoSessionContext'

type DemoSessionProviderProps = PropsWithChildren<{
  initialAuthenticated?: boolean
  initialOrganizationId?: string
}>

const ORGANIZATION_STORAGE_KEY = 'capitalflow.organizations.v1'

function readOrganizations(): Organization[] {
  try {
    const stored = window.localStorage.getItem(ORGANIZATION_STORAGE_KEY)
    if (stored) {
      const overrides = JSON.parse(stored) as Record<string, Partial<Organization>>
      return demoOrganizations.map((organization) => ({
        ...organization,
        ...(overrides[organization.id] ?? {}),
      }))
    }
  } catch {
    // Use demo organizations if browser storage is unavailable.
  }
  return demoOrganizations
}

export function DemoSessionProvider({
  children,
  initialAuthenticated = false,
  initialOrganizationId = demoOrganizations[0].id,
}: DemoSessionProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthenticated)
  const [activeOrganizationId, setActiveOrganizationId] =
    useState(initialOrganizationId)
  const [organizations, setOrganizations] =
    useState<Organization[]>(readOrganizations)

  const activeOrganization = useMemo(
    () =>
      organizations.find(
        (organization) => organization.id === activeOrganizationId,
      ) ?? organizations[0],
    [activeOrganizationId, organizations],
  )

  const value = useMemo<DemoSessionValue>(
    () => ({
      isAuthenticated,
      activeOrganization,
      organizations,
      user: demoUser,
      signIn: () => {
        writeSession(true)
        setIsAuthenticated(true)
      },
      signOut: () => {
        writeSession(false)
        setIsAuthenticated(false)
      },
      switchOrganization: (organizationId: string) => {
        if (
          organizations.some(
            (organization) => organization.id === organizationId,
          )
        ) {
          setActiveOrganizationId(organizationId)
        }
      },
      updateOrganization: (organizationId: string, updates: Partial<Organization>) => {
        setOrganizations((current) => {
          const next = current.map((organization) =>
            organization.id === organizationId
              ? { ...organization, ...updates }
              : organization,
          )
          try {
            const stored = window.localStorage.getItem(ORGANIZATION_STORAGE_KEY)
            const overrides = stored
              ? (JSON.parse(stored) as Record<string, Partial<Organization>>)
              : {}
            window.localStorage.setItem(
              ORGANIZATION_STORAGE_KEY,
              JSON.stringify({
                ...overrides,
                [organizationId]: next.find(
                  (organization) => organization.id === organizationId,
                ),
              }),
            )
          } catch {
            // Keep the in-memory organization update usable.
          }
          return next
        })
      },
    }),
    [activeOrganization, isAuthenticated, organizations],
  )

  return (
    <DemoSessionContext.Provider value={value}>
      {children}
    </DemoSessionContext.Provider>
  )
}
