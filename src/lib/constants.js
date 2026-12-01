export const STATUSES = [
  { id: 'backlog', name: 'Backlog', color: 'var(--muted)' },
  { id: 'todo', name: 'To do', color: 'var(--indigo)' },
  { id: 'in_progress', name: 'In progress', color: 'var(--ochre)', wip: 4 },
  { id: 'review', name: 'In review', color: 'var(--plum)', wip: 3 },
  { id: 'done', name: 'Done', color: 'var(--moss)' },
]
export const STATUS_IDS = STATUSES.map((s) => s.id)
export const statusById = Object.fromEntries(STATUSES.map((s) => [s.id, s]))

export const PRIORITIES = [
  { id: 'urgent', name: 'Urgent', level: 4, color: 'var(--accent)' },
  { id: 'high', name: 'High', level: 3, color: 'var(--ochre)' },
  { id: 'medium', name: 'Medium', level: 2, color: 'var(--indigo)' },
  { id: 'low', name: 'Low', level: 1, color: 'var(--muted)' },
]
export const priorityById = Object.fromEntries(PRIORITIES.map((p) => [p.id, p]))

export const TYPES = [
  { id: 'task', name: 'Task', color: 'var(--indigo)' },
  { id: 'bug', name: 'Bug', color: 'var(--accent)' },
  { id: 'story', name: 'Story', color: 'var(--moss)' },
  { id: 'spike', name: 'Spike', color: 'var(--plum)' },
]
export const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]))

export const LABELS = [
  { id: 'frontend', name: 'frontend', color: 'var(--indigo)' },
  { id: 'backend', name: 'backend', color: 'var(--plum)' },
  { id: 'design', name: 'design', color: 'var(--accent)' },
  { id: 'a11y', name: 'a11y', color: 'var(--moss)' },
  { id: 'perf', name: 'perf', color: 'var(--ochre)' },
  { id: 'infra', name: 'infra', color: 'var(--ink-2)' },
  { id: 'docs', name: 'docs', color: 'var(--muted)' },
  { id: 'research', name: 'research', color: 'var(--plum)' },
]
export const labelById = Object.fromEntries(LABELS.map((l) => [l.id, l]))

export const POINTS = [1, 2, 3, 5, 8, 13]

export const PROJECT_SWATCHES = ['#E0522C', '#2E4B7C', '#4E6B48', '#CF8F14', '#7D3E63', '#3A362E']
