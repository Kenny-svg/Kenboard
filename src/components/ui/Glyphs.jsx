import { Bug, BookOpen, CheckSquare, FlaskConical, Check } from 'lucide-react'
import { priorityById, statusById, typeById, labelById } from '@/lib/constants'
import { dueState, formatDue } from '@/lib/dates'
import { cx } from '@/lib/cx'

/** Signal-strength style bars; "urgent" becomes a solid stamp. */
export function PriorityGlyph({ priority, withLabel = false }) {
  const p = priorityById[priority]
  return (
    <span className="inline-flex items-center gap-1.5" title={`${p.name} priority`}>
      {p.id === 'urgent' ? (
        <span className="grid h-3.5 w-3.5 place-items-center bg-accent font-mono text-[10px] font-bold leading-none text-[#1c1a15]">!</span>
      ) : (
        <span className="flex h-3.5 items-end gap-[2px]">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className="w-[3px]"
              style={{ height: `${n * 4 + 2}px`, backgroundColor: n <= p.level ? p.color : 'var(--hair)' }}
            />
          ))}
        </span>
      )}
      {withLabel && <span className="text-sm">{p.name}</span>}
    </span>
  )
}

const TYPE_ICONS = { task: CheckSquare, bug: Bug, story: BookOpen, spike: FlaskConical }

export function TypeGlyph({ type, size = 14, withLabel = false }) {
  const t = typeById[type]
  const Icon = TYPE_ICONS[type]
  return (
    <span className="inline-flex items-center gap-1.5" title={t.name}>
      <Icon size={size} strokeWidth={2.25} style={{ color: t.color }} />
      {withLabel && <span className="text-sm">{t.name}</span>}
    </span>
  )
}

/** Rubber-stamp status marker. */
export function StatusStamp({ status, compact = false }) {
  const s = statusById[status]
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap border-[1.5px] font-mono font-medium uppercase tracking-wider',
        compact ? 'px-1.5 py-px text-[9.5px]' : 'px-2 py-0.5 text-[10.5px]',
      )}
      style={{ borderColor: s.color, color: s.color }}
    >
      {status === 'done' ? <Check size={11} strokeWidth={3} /> : <span className="size-1.5 rounded-full" style={{ backgroundColor: s.color }} />}
      {s.name}
    </span>
  )
}

export function LabelChip({ id }) {
  const l = labelById[id]
  if (!l) return null
  return (
    <span className="inline-flex items-center gap-1 border border-hair bg-paper px-1.5 py-px font-mono text-[10px] text-ink-2">
      <span className="size-1.5 rotate-45" style={{ backgroundColor: l.color }} />
      {l.name}
    </span>
  )
}

export function DueChip({ iso, status, className }) {
  if (!iso) return null
  const state = dueState(iso, status)
  return (
    <span
      className={cx(
        'inline-flex items-center px-1.5 py-px font-mono text-[10.5px] font-medium',
        state === 'overdue' && 'bg-accent text-[#1c1a15]',
        state === 'today' && 'bg-butter text-ink',
        state === 'soon' && 'text-ink',
        state === 'later' && 'text-muted',
        status === 'done' && 'line-through',
        className,
      )}
    >
      {formatDue(iso)}
    </span>
  )
}

export function Kbd({ children, className }) {
  return (
    <kbd className={cx('inline-grid min-w-5 place-items-center border border-current/40 px-1 font-mono text-[10px] leading-4 opacity-80', className)}>
      {children}
    </kbd>
  )
}
