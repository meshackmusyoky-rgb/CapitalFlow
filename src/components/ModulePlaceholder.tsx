import { Icon } from './Icon'

type ModulePlaceholderProps = {
  label: string
}

export function ModulePlaceholder({ label }: ModulePlaceholderProps) {
  return (
    <div className="placeholder-page">
      <span className="eyebrow">CAPITALFLOW WORKSPACE</span>
      <h1>{label}</h1>
      <p>This module is ready for the next implementation phase.</p>
      <div className="placeholder-card">
        <span className="placeholder-icon">
          <Icon name="lock" size={24} />
        </span>
        <div>
          <strong>Application shell foundation</strong>
          <p>
            Navigation, organisation context and permission-aware layout are in
            place.
          </p>
        </div>
      </div>
    </div>
  )
}
