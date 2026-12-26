import type { Assessment } from '../types/models'

export function calculateFundabilityScore(
  categories: Assessment['categories'],
) {
  return Math.min(
    100,
    Math.round(
      categories.reduce((total, category) => total + category.score, 0),
    ),
  )
}

/** Scores are shown to one decimal place, e.g. 4.8 or 3.1 (whole numbers stay whole). */
export function formatScore(value: number) {
  return String(Math.round(value * 10) / 10)
}
