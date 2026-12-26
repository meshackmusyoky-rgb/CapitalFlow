import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { navigationItems } from '../data/demo'
import { ToastProvider } from '../context/ToastProvider'
import { CommandPalette } from './CommandPalette'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const pageTitles: Record<string, string> = {
  ...Object.fromEntries(navigationItems.map((item) => [item.path, item.label])),
  '/settings': 'Organisation Settings',
  '/invoices': 'Invoicing & Payments',
}

export function WorkspaceLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const location = useLocation()
  const seed = new URLSearchParams(location.search).get('q') ?? ''

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const title = pageTitles[location.pathname]
    document.title = title ? `${title} · CapitalFlow` : 'CapitalFlow'
    window.scrollTo?.({ top: 0 })
  }, [location.pathname])

  return (
    <ToastProvider>
      <div className="app-shell">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        {mobileMenuOpen && (
          <button
            className="sidebar-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          />
        )}
        <div className="main-area">
          <Topbar
            onOpenMobile={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setPaletteOpen(true)}
          />
          <main className="page-content">
            <div className="route-transition" key={`${location.pathname}?${seed}`}>
              <Outlet />
            </div>
          </main>
        </div>
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
        />
      </div>
    </ToastProvider>
  )
}
