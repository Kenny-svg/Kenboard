import { priorityById } from './constants'

export const EMPTY_FILTERS = Object.freeze({ q: '', assignees: [], priorities: [], labels: [], types: [] })

export const isFiltering = (f) =>
  Boolean(f.q) || f.assignees.length > 0 || f.priorities.length > 0 || f.labels.length > 0 || f.types.length > 0

export function matchesFilters(task, f) {
  if (f.q) {
    const q = f.q.toLowerCase()
    if (!task.title.toLowerCase().includes(q) && !task.key.toLowerCase().includes(q)) return false
  }
  if (f.assignees.length && !f.assignees.includes(task.assigneeId ?? 'none')) return false
  if (f.priorities.length && !f.priorities.includes(task.priority)) return false
  if (f.types.length && !f.types.includes(task.type)) return false
  if (f.labels.length && !f.labels.some((l) => task.labels.includes(l))) return false
  return true
}

const seqOf = (key) => Number(key.split('-')[1])

export const SORTERS = {
  key: (a, b) => seqOf(a.key) - seqOf(b.key),
  title: (a, b) => a.title.localeCompare(b.title),
  priority: (a, b) => priorityById[a.priority].level - priorityById[b.priority].level,
  due: (a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'),
  points: (a, b) => (a.points ?? 0) - (b.points ?? 0),
  assignee: (a, b) => (a.assigneeId ?? 'zz').localeCompare(b.assigneeId ?? 'zz'),
}
