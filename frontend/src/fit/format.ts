// Date formatting for reports. Values that aren't real dates (the sample's "[start]"
// placeholders) are shown as they are.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2025-03" -> "Mar 2025" */
export function monthYear(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  return match ? `${MONTHS[Number(match[2]) - 1]} ${match[1]}` : value
}

/** "Mar 2025 – present" */
export function monthRange(start: string, end: string | null): string {
  return `${monthYear(start)} – ${end ? monthYear(end) : 'present'}`
}

/** "2021 – 2024" */
export function yearRange(start: string, end: string | null): string {
  const year = (value: string) => (/^\d{4}/.test(value) ? value.slice(0, 4) : value)
  return `${year(start)} – ${end ? year(end) : 'present'}`
}

/** An ISO timestamp as "Dec 1, 2026"; anything else as is. */
export function longDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
