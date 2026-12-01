import { differenceInCalendarDays, format, formatDistanceToNowStrict, isThisYear } from 'date-fns'

/** overdue | today | soon (≤7d) | later | null */
export function dueState(iso, status) {
  if (!iso || status === 'done') return iso ? 'later' : null
  const d = differenceInCalendarDays(new Date(iso), new Date())
  if (d < 0) return 'overdue'
  if (d === 0) return 'today'
  if (d <= 7) return 'soon'
  return 'later'
}

export function formatDue(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  const d = differenceInCalendarDays(date, new Date())
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  if (d === -1) return 'Yesterday'
  return format(date, isThisYear(date) ? 'MMM d' : 'MMM d, yyyy')
}

export const ago = (iso) => `${formatDistanceToNowStrict(new Date(iso))} ago`

export const toInputDate = (iso) => (iso ? format(new Date(iso), 'yyyy-MM-dd') : '')
export const fromInputDate = (v) => (v ? new Date(`${v}T12:00:00`).toISOString() : null)
