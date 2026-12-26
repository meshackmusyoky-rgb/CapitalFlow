/** Distinct, accessible colours so neighbouring bars and lines are easy to tell apart. */
export const chartColors = [
  '#3b82f6', // blue
  '#14a6b3', // teal
  '#7c5cc9', // purple
  '#f36f21', // orange
  '#23a26d', // green
  '#e5a100', // amber
  '#d9486b', // rose
  '#4b5d7a', // slate
]

export function colorAt(index: number) {
  return chartColors[index % chartColors.length]
}

export const stageColors: Record<string, string> = {
  Scouting: '#3b82f6',
  Diagnostic: '#14a6b3',
  'Proposal Prep': '#7c5cc9',
  'Funder Engagement': '#f36f21',
  Disbursed: '#23a26d',
  'On Hold': '#e5a100',
  Lost: '#d9486b',
}
