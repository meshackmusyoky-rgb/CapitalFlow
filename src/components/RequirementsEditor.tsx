import { useState } from 'react'
import type { Requirement, RequirementCategory } from '../types/models'

const requirementCategories: RequirementCategory[] = [
  'Eligibility',
  'Documents',
  'Financial',
  'Legal & compliance',
  'Security / collateral',
  'Other',
]

type FormTabsProps<T extends string> = {
  tabs: { id: T; label: string }[]
  active: T
  onChange: (tab: T) => void
}

export function FormTabs<T extends string>({
  tabs,
  active,
  onChange,
}: FormTabsProps<T>) {
  return (
    <div className="form-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={active === tab.id ? 'active' : ''}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

type EditorProps = {
  requirements: Requirement[]
  onChange: (requirements: Requirement[]) => void
  subject: string
}

export function RequirementsEditor({
  requirements,
  onChange,
  subject,
}: EditorProps) {
  const [text, setText] = useState('')
  const [category, setCategory] = useState<RequirementCategory>('Documents')
  const [mandatory, setMandatory] = useState(true)

  const add = () => {
    const value = text.trim()
    if (!value) return
    onChange([
      ...requirements,
      {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: value,
        category,
        mandatory,
      },
    ])
    setText('')
  }

  return (
    <div className="requirements-editor">
      <p className="requirements-hint">
        List everything needed for this {subject}, for example eligibility
        rules, documents to submit, financial statements or security.
      </p>
      <div className="requirement-add">
        <label className="requirement-text">
          <span>Requirement</span>
          <input
            value={text}
            placeholder="e.g. Three years of audited financial statements"
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                add()
              }
            }}
          />
        </label>
        <label>
          <span>Category</span>
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as RequirementCategory)
            }
          >
            {requirementCategories.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="requirement-mandatory">
          <input
            type="checkbox"
            checked={mandatory}
            onChange={(event) => setMandatory(event.target.checked)}
          />
          <span>Mandatory</span>
        </label>
        <button
          type="button"
          className="primary-button"
          onClick={add}
          disabled={!text.trim()}
        >
          Add requirement
        </button>
      </div>

      {requirements.length === 0 ? (
        <p className="requirements-empty">No requirements listed yet.</p>
      ) : (
        <ol className="requirement-list">
          {requirements.map((requirement) => (
            <li key={requirement.id}>
              <div>
                <strong>{requirement.text}</strong>
                <small>
                  <span className="requirement-tag">{requirement.category}</span>
                  <span
                    className={`requirement-tag ${
                      requirement.mandatory ? 'mandatory' : 'optional'
                    }`}
                  >
                    {requirement.mandatory ? 'Mandatory' : 'Optional'}
                  </span>
                </small>
              </div>
              <button
                type="button"
                className="requirement-toggle"
                onClick={() =>
                  onChange(
                    requirements.map((item) =>
                      item.id === requirement.id
                        ? { ...item, mandatory: !item.mandatory }
                        : item,
                    ),
                  )
                }
              >
                {requirement.mandatory ? 'Make optional' : 'Make mandatory'}
              </button>
              <button
                type="button"
                className="requirement-remove"
                aria-label={`Remove requirement: ${requirement.text}`}
                onClick={() =>
                  onChange(requirements.filter((item) => item.id !== requirement.id))
                }
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export function RequirementsList({
  requirements,
}: {
  requirements?: Requirement[]
}) {
  const items = requirements ?? []
  if (items.length === 0) {
    return <p>No requirements listed.</p>
  }
  return (
    <ul className="requirement-readonly">
      {items.map((requirement) => (
        <li key={requirement.id}>
          <span
            className={`requirement-tag ${
              requirement.mandatory ? 'mandatory' : 'optional'
            }`}
          >
            {requirement.mandatory ? 'Mandatory' : 'Optional'}
          </span>
          <span>{requirement.text}</span>
          <small>{requirement.category}</small>
        </li>
      ))}
    </ul>
  )
}
