import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { navigationItems } from '../data/demo'
import { useWorkspaceInsights } from '../hooks/useWorkspaceInsights'
import type { IconName } from '../types/models'
import { Icon } from './Icon'

type PaletteItem = {
  id: string
  group: string
  title: string
  subtitle?: string
  to: string
  icon: IconName
  keywords?: string
}

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
}

const quickActions: PaletteItem[] = [
  { id: 'qa-client', group: 'Quick actions', title: 'Register a new client', to: '/clients?action=new', icon: 'plus', keywords: 'add create sme' },
  { id: 'qa-assessment', group: 'Quick actions', title: 'Start an SME assessment', to: '/assessments', icon: 'assessment', keywords: 'new fundability score' },
  { id: 'qa-pipeline', group: 'Quick actions', title: 'Review the funding pipeline board', to: '/funding-pipeline', icon: 'application', keywords: 'kanban stages' },
  { id: 'qa-invoice', group: 'Quick actions', title: 'Raise an invoice', to: '/invoices', icon: 'invoice', keywords: 'bill payment fee' },
]

const pageItems: PaletteItem[] = [
  ...navigationItems.map((item) => ({
    id: `page-${item.path}`,
    group: 'Go to',
    title: item.label,
    to: item.path,
    icon: item.icon,
  })),
  { id: 'page-/settings', group: 'Go to', title: 'Organisation Settings', to: '/settings', icon: 'settings' as const },
  { id: 'page-/invoices', group: 'Go to', title: 'Invoicing & Payments', to: '/invoices', icon: 'invoice' as const },
]

function score(item: PaletteItem, terms: string[]) {
  const title = item.title.toLowerCase()
  const haystack = `${title} ${(item.subtitle ?? '').toLowerCase()} ${item.keywords ?? ''}`
  let total = 0
  for (const term of terms) {
    if (!haystack.includes(term)) return -1
    total += title.startsWith(term) ? 3 : title.includes(term) ? 2 : 1
  }
  return total
}

function highlight(text: string, terms: string[]): ReactNode {
  const needle = terms.find((term) => text.toLowerCase().includes(term))
  if (!needle) return text
  const start = text.toLowerCase().indexOf(needle)
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, start + needle.length)}</mark>
      {text.slice(start + needle.length)}
    </>
  )
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { search } = useWorkspaceInsights()

  const terms = useMemo(
    () => query.toLowerCase().split(/\s+/).filter(Boolean),
    [query],
  )

  const results = useMemo(() => {
    if (terms.length === 0) return [...quickActions, ...pageItems.slice(0, 5)]
    return [...quickActions, ...pageItems, ...search]
      .map((item) => ({ item, rank: score(item, terms) }))
      .filter(({ rank }) => rank >= 0)
      .sort((a, b) => b.rank - a.rank)
      .slice(0, 9)
      .map(({ item }) => item)
      .map((item, _index, all) => ({
        item,
        order: all.findIndex((other) => other.group === item.group),
      }))
      .sort((a, b) => a.order - b.order)
      .map(({ item }) => item)
  }, [search, terms])

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [active])

  if (!open) return null

  const close = () => {
    setQuery('')
    setActive(0)
    onClose()
  }
  const choose = (item: PaletteItem | undefined) => {
    if (!item) return
    close()
    navigate(item.to)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => (results.length === 0 ? 0 : (index + 1) % results.length))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) =>
        results.length === 0 ? 0 : (index - 1 + results.length) % results.length,
      )
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(results[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') {
      event.preventDefault()
    }
  }

  return (
    <div className="palette-backdrop" onMouseDown={close}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search workspace"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="palette-input">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[active] ? `palette-${results[active].id}` : undefined}
            aria-label="Search clients, funders, proposals and pages"
            placeholder="Search clients, funders, proposals, or jump to a page…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="palette-results" id="palette-results" role="listbox" ref={listRef}>
          {results.length === 0 && (
            <p className="palette-empty">
              No matches for “{query}”. Try a client name, a reference number or a page.
            </p>
          )}
          {results.map((item, index) => {
            const showGroup = index === 0 || results[index - 1].group !== item.group
            return (
              <div key={item.id}>
                {showGroup && <span className="palette-group">{item.group}</span>}
                <button
                  type="button"
                  role="option"
                  id={`palette-${item.id}`}
                  aria-selected={index === active}
                  className={`palette-item ${index === active ? 'active' : ''}`}
                  onMouseMove={() => setActive(index)}
                  onClick={() => choose(item)}
                >
                  <span className="palette-icon">
                    <Icon name={item.icon} size={16} />
                  </span>
                  <span className="palette-copy">
                    <strong>{highlight(item.title, terms)}</strong>
                    {item.subtitle && <small>{highlight(item.subtitle, terms)}</small>}
                  </span>
                  <span className="palette-enter">↵</span>
                </button>
              </div>
            )
          })}
        </div>
        <div className="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
    </div>
  )
}
