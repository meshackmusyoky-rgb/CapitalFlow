import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { Client } from '../types/models'

type ClientSearchSelectProps = {
  clients: Client[]
  value: string
  onChange: (clientId: string) => void
  label?: string
  disabled?: boolean
}

const MAX_RESULTS = 8

function optionLabel(client: Client) {
  return `${client.name} — ${client.clientNumber}`
}

/** A type-to-search client picker that replaces a long drop-down. */
export function ClientSearchSelect({
  clients,
  value,
  onChange,
  label = 'Client *',
  disabled = false,
}: ClientSearchSelectProps) {
  const selected = clients.find((client) => client.id === value)
  const [text, setText] = useState(selected ? optionLabel(selected) : '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const labelId = useId()

  const terms = text.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const showingSelection = selected && text === optionLabel(selected)
  const matches = useMemo(() => {
    if (terms.length === 0 || showingSelection) return clients
    return clients.filter((client) => {
      const haystack =
        `${client.name} ${client.clientNumber} ${client.sector} ${client.contactName} ${client.location}`.toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
  }, [clients, showingSelection, terms])
  const visible = matches.slice(0, MAX_RESULTS)

  useEffect(() => {
    inputRef.current?.setCustomValidity(
      value ? '' : 'Search for a client and choose one from the list.',
    )
  }, [value])

  const choose = (client: Client) => {
    onChange(client.id)
    setText(optionLabel(client))
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActive((index) => (visible.length ? (index + 1) % visible.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) =>
        visible.length ? (index - 1 + visible.length) % visible.length : 0,
      )
    } else if (event.key === 'Enter' && open && visible[active]) {
      event.preventDefault()
      choose(visible[active])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="client-picker">
      <span id={labelId}>{label}</span>
      <input
        ref={inputRef}
        role="combobox"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && visible[active] ? `${listId}-${visible[active].id}` : undefined
        }
        autoComplete="off"
        placeholder="Type a client name or reference number…"
        value={text}
        disabled={disabled}
        required
        onFocus={(event) => {
          event.currentTarget.select()
          setOpen(true)
        }}
        onChange={(event) => {
          setText(event.target.value)
          setActive(0)
          setOpen(true)
          if (value) onChange('')
        }}
        onBlur={() => {
          setOpen(false)
          setText(selected ? optionLabel(selected) : '')
        }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul className="client-picker-list" id={listId} role="listbox">
          {visible.length === 0 && (
            <li className="client-picker-empty">No client matches “{text}”.</li>
          )}
          {visible.map((client, index) => (
            <li
              key={client.id}
              id={`${listId}-${client.id}`}
              role="option"
              aria-selected={client.id === value}
              className={index === active ? 'active' : ''}
              onMouseDown={(event) => {
                event.preventDefault()
                choose(client)
              }}
              onMouseMove={() => setActive(index)}
            >
              <strong>{client.name}</strong>
              <small>
                {client.clientNumber} · {client.sector} · {client.status}
              </small>
            </li>
          ))}
          {matches.length > MAX_RESULTS && (
            <li className="client-picker-empty">
              {matches.length - MAX_RESULTS} more — keep typing to narrow down.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
