import { useMemo, useState } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { dueState } from '@/lib/dates'
import { priorityById } from '@/lib/constants'
import { cx } from '@/lib/cx'
import { TaskRow } from '@/components/TaskRow'
import { RowsSkeleton } from '@/components/ui/Skeleton'
import { useQuery } from '@/hooks/useQuery'

const BUCKETS = [
  { id: 'overdue', name: 'Overdue', note: 'past due date' },
  { id: 'today', name: 'Today', note: 'due today' },
  { id: 'soon', name: 'This week', note: 'due in the next 7 days' },
  { id: 'later', name: 'Later', note: 'due after this week' },
  { id: 'none', name: 'No due date', note: 'not scheduled' },
]

const MODES = [
  { id: 'assigned', label: 'Assigned to me' },
  { id: 'reported', label: 'Created by me' },
  { id: 'done', label: 'Completed' },
]

export default function MyWork() {
  const me = useAuthStore((s) => s.user)
  const tasks = useBoardStore((s) => s.tasks)
  const [mode, setMode] = useState('assigned')
  const { isLoading } = useQuery(`my-work:${mode}`, { min: 400, max: 900 })

  const { buckets, done, count } = useMemo(() => {
    const all = Object.values(tasks)
    const pool =
      mode === 'reported' ? all.filter((t) => t.reporterId === me.id && t.status !== 'done')
        : all.filter((t) => t.assigneeId === me.id && t.status !== 'done')
    const buckets = Object.fromEntries(BUCKETS.map((b) => [b.id, []]))
    for (const t of pool) buckets[dueState(t.dueDate, t.status) ?? 'none'].push(t)
    for (const list of Object.values(buckets)) {
      list.sort((a, b) => priorityById[b.priority].level - priorityById[a.priority].level)
    }
    const done = all
      .filter((t) => t.assigneeId === me.id && t.status === 'done')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
    return { buckets, done, count: pool.length }
  }, [tasks, me.id, mode])

  return (
    <div className="mx-auto max-w-[980px] px-4 py-6 md:px-8 md:py-8">
      <p className="label-eyebrow">{me.name} · {me.role}</p>
      <h1 className="mt-2 font-serif text-[40px] leading-none md:text-[56px]">My work</h1>

      <div className="mt-6 flex border-b-[1.5px] border-edge">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={cx(
              '-mb-[1.5px] border-[1.5px] px-4 py-2 text-sm font-medium',
              mode === m.id ? 'border-edge border-b-paper bg-paper' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            {m.label}
          </button>
        ))}
        <span className="ml-auto self-center font-mono text-[11px] text-muted">
          {isLoading ? '—' : mode === 'done' ? done.length : count} tickets
        </span>
      </div>

      {isLoading ? (
        <div className="mt-6 border-[1.5px] border-hair bg-card"><RowsSkeleton rows={6} /></div>
      ) : mode === 'done' ? (
        <div className="mt-6 border-[1.5px] border-edge bg-card">
          {done.length ? done.map((t) => <TaskRow key={t.id} task={t} />) : <Empty />}
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {BUCKETS.map((b) => buckets[b.id].length > 0 && (
            <section key={b.id} className="anim-rise">
              <div className="mb-2 flex items-baseline gap-3">
                <h2 className={cx('font-serif text-[26px] leading-none', b.id === 'overdue' && 'text-accent')}>{b.name}</h2>
                <span className="font-mono text-[10.5px] text-muted">{buckets[b.id].length} · {b.note}</span>
              </div>
              <div className={cx('border-[1.5px] bg-card', b.id === 'overdue' ? 'border-accent shadow-[3px_3px_0_0_var(--accent)]' : 'border-edge')}>
                {buckets[b.id].map((t) => <TaskRow key={t.id} task={t} />)}
              </div>
            </section>
          ))}
          {count === 0 && <Empty />}
        </div>
      )}
    </div>
  )
}

function Empty() {
  return (
    <div className="px-4 py-16 text-center">
      <div className="font-serif text-3xl">No tickets</div>
      <div className="mt-1 text-sm text-muted">Tickets that match this view will appear here.</div>
    </div>
  )
}
