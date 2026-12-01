import { STATUSES, PRIORITIES, TYPES, LABELS, POINTS } from '@/lib/constants'
import { USERS } from '@/data/users'
import { Avatar } from './Avatar'
import { PriorityGlyph, TypeGlyph } from './Glyphs'

export const statusOptions = STATUSES.map((s) => ({
  value: s.id,
  label: s.name,
  icon: <span className="size-2.5 border-[1.5px]" style={{ borderColor: s.color, backgroundColor: s.id === 'done' ? s.color : 'transparent' }} />,
}))

export const priorityOptions = PRIORITIES.map((p) => ({ value: p.id, label: p.name, icon: <PriorityGlyph priority={p.id} /> }))

export const typeOptions = TYPES.map((t) => ({ value: t.id, label: t.name, icon: <TypeGlyph type={t.id} /> }))

export const labelOptions = LABELS.map((l) => ({
  value: l.id,
  label: l.name,
  icon: <span className="size-2 rotate-45" style={{ backgroundColor: l.color }} />,
}))

export const pointOptions = [
  { value: null, label: 'No estimate' },
  ...POINTS.map((p) => ({ value: p, label: `${p} point${p > 1 ? 's' : ''}`, hint: '•'.repeat(Math.min(p, 5)) })),
]

export const assigneeOptions = (memberIds) => [
  { value: null, label: 'Unassigned', icon: <Avatar userId={null} size="xs" /> },
  ...USERS.filter((u) => !memberIds || memberIds.includes(u.id)).map((u) => ({
    value: u.id,
    label: u.name,
    hint: u.role.split(' ')[0],
    icon: <Avatar userId={u.id} size="xs" ring={false} />,
  })),
]
