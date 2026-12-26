import { useId, useState, type CSSProperties } from 'react'
import { useCountUp } from '../hooks/useCountUp'
import { colorAt } from '../utils/palette'

type SparklineProps = {
  values: number[]
  color: string
  label: string
}

export function Sparkline({ values, color, label }: SparklineProps) {
  const gradientId = useId()
  const width = 96
  const height = 34
  const max = Math.max(...values, 1)
  const step = values.length > 1 ? width / (values.length - 1) : width
  const points = values.map((value, index) => [
    index * step,
    height - 4 - (value / max) * (height - 10),
  ])
  const line = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ')
  const area = `${line} L${width} ${height} L0 ${height} Z`
  const last = points.at(-1) ?? [0, height]

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} className="sparkline-area" />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="sparkline-line"
      />
      <circle cx={last[0]} cy={last[1]} r="2.8" fill={color} className="sparkline-dot" />
    </svg>
  )
}

type GaugeProps = {
  value: number
  max?: number
  size?: number
  color?: string
}

export function Gauge({ value, max = 100, size = 96, color = '#14a6b3' }: GaugeProps) {
  const animated = useCountUp(value, 1100)
  const stroke = 9
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const fraction = Math.min(1, Math.max(0, animated / max))

  return (
    <div className="gauge" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#eef1f4"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="gauge-label">
        <strong>{Math.round(animated)}</strong>
        <span>/{max}</span>
      </div>
    </div>
  )
}

type DonutChartProps = {
  counts: Record<string, number>
  unit: string
  emptyText: string
}

const MAX_SLICES = 7

/** A donut (pie) chart with a hoverable legend. Smaller groups beyond seven are combined as "Other". */
export function DonutChart({ counts, unit, emptyText }: DonutChartProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const sorted = Object.entries(counts)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
  const slices =
    sorted.length > MAX_SLICES
      ? [
          ...sorted.slice(0, MAX_SLICES - 1),
          [
            'Other',
            sorted.slice(MAX_SLICES - 1).reduce((sum, [, value]) => sum + value, 0),
          ] as [string, number],
        ]
      : sorted
  const total = slices.reduce((sum, [, value]) => sum + value, 0)

  if (total === 0) {
    return <p className="analytics-empty">{emptyText}</p>
  }

  const size = 190
  const stroke = 34
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const gap = slices.length > 1 ? 2.5 : 0
  const lengths = slices.map(([, value]) => (value / total) * circumference)
  const offsets = lengths.map((_, index) =>
    lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  )
  const active = hovered === null ? null : slices[hovered]

  return (
    <div className="donut-chart">
      <div className="donut-figure">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={slices
            .map(([label, value]) => `${label}: ${value}`)
            .join(', ')}
        >
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {slices.map(([label], index) => {
              const dash = Math.max(0, lengths[index] - gap)
              return (
                <circle
                  key={label}
                  className={`donut-segment ${
                    hovered !== null && hovered !== index ? 'dim' : ''
                  }`}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={colorAt(index)}
                  strokeWidth={hovered === index ? stroke + 6 : stroke}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offsets[index]}
                  style={
                    {
                      '--c': circumference,
                      '--len': dash,
                      animationDelay: `${index * 90}ms`,
                    } as CSSProperties
                  }
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                />
              )
            })}
          </g>
        </svg>
        <div className="donut-centre">
          <strong>{active ? active[1] : total}</strong>
          <span>
            {active
              ? `${Math.round((active[1] / total) * 100)}% · ${active[0]}`
              : unit}
          </span>
        </div>
      </div>
      <ul className="donut-legend">
        {slices.map(([label, value], index) => (
          <li
            key={label}
            className={hovered === index ? 'active' : ''}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
          >
            <span className="swatch" style={{ background: colorAt(index) }} />
            <span className="donut-label">{label}</span>
            <strong>{value}</strong>
            <small>{Math.round((value / total) * 100)}%</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
