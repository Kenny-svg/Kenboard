import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { differenceInCalendarDays, format, subDays } from 'date-fns'
import { ArrowUpRight } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { USERS } from '@/data/users'
import { STATUSES, priorityById } from '@/lib/constants'
import { cx } from '@/lib/cx'
import { Avatar } from '@/components/ui/Avatar'
import { TaskRow } from '@/components/TaskRow'
import { ActivityItem } from '@/components/ActivityItem'
import { OverviewSkeleton } from '@/components/ui/Skeleton'
import { useQuery } from '@/hooks/useQuery'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Overview() {
  const me = useAuthStore((s) => s.user)
  const tasks = useBoardStore((s) => s.tasks)
  const projects = useBoardStore((s) => s.projects)
  const activity = useBoardStore((s) => s.activity)

  const stats = useMemo(() => {
    const all = Object.values(tasks)
    const today = new Date()
    const weekAgo = subDays(today, 7).toISOString()
    const mine = all.filter((t) => t.assigneeId === me.id && t.status !== 'done')
    const daysTo = (t) => differenceInCalendarDays(new Date(t.dueDate), today)

    const queue = [...mine].sort((a, b) =>
      priorityById[b.priority].level - priorityById[a.priority].level ||
      (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'),
    )

    const workload = USERS.map((u) => {
      const open = all.filter((t) => t.assigneeId === u.id && t.status !== 'done')
      return { user: u, count: open.length, points: open.reduce((s, t) => s + (t.points ?? 0), 0) }
    }).sort((a, b) => b.points - a.points)

    const byProject = Object.values(projects).map((p) => {
      const pts = all.filter((t) => t.projectId === p.id)
      const counts = Object.fromEntries(STATUSES.map((s) => [s.id, pts.filter((t) => t.status === s.id).length]))
      return { project: p, total: pts.length, counts, pct: pts.length ? Math.round((counts.done / pts.length) * 100) : 0 }
    })

    return {
      open: mine.length,
      dueSoon: mine.filter((t) => t.dueDate && daysTo(t) >= 0 && daysTo(t) <= 7).length,
      overdue: mine.filter((t) => t.dueDate && daysTo(t) < 0).length,
      shipped: all.filter((t) => t.completedAt && t.completedAt >= weekAgo).length,
      queue: queue.slice(0, 7),
      workload,
      maxPoints: Math.max(1, ...workload.map((w) => w.points)),
      byProject,
    }
  }, [tasks, projects, me.id])

  const { isLoading } = useQuery('overview', { min: 700, max: 1200 })
  if (isLoading) return <OverviewSkeleton />

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 md:px-8 md:py-8">
      <header className="anim-rise">
        <p className="label-eyebrow">{format(new Date(), 'EEEE · d MMMM yyyy')}</p>
        <h1 className="mt-2 font-serif text-[40px] leading-[1] sm:text-[52px] md:text-[64px]">
          {greeting()}, <em className="text-accent">{me.name.split(' ')[0]}</em>.
        </h1>
        <p className="mt-3 max-w-xl text-ink-2">
          You have <b>{stats.open} open tickets</b>
          {stats.overdue > 0 && <>, <span className="bg-accent px-1 text-[#1c1a15]">{stats.overdue} overdue</span></>}
          {' '}and {stats.dueSoon} due this week. The team completed {stats.shipped} in the last seven days.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-2 border-[1.5px] border-edge bg-card shadow-hard md:grid-cols-4">
        <Stat label="Assigned to you" value={stats.open} />
        <Stat label="Due in 7 days" value={stats.dueSoon} />
        <Stat label="Overdue" value={stats.overdue} tone={stats.overdue ? 'accent' : null} />
        <Stat label="Completed · 7d" value={stats.shipped} tone="moss" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.45fr_1fr] [&>*]:min-w-0">
        <div className="space-y-8">
          <Panel title="Your open tickets" aside={<Link to="/my-work" className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-wider hover:text-accent">All my work <ArrowUpRight size={12} /></Link>}>
            {stats.queue.length ? stats.queue.map((t) => <TaskRow key={t.id} task={t} />) : (
              <div className="px-4 py-10 text-center text-sm text-muted">No open tickets assigned to you.</div>
            )}
          </Panel>

          <Panel title="Projects">
            <ul>
              {stats.byProject.map(({ project, total, counts, pct }) => (
                <li key={project.id} className="border-b border-hair last:border-0">
                  <Link to={`/p/${project.key}`} className="group block px-4 py-3.5 hover:bg-butter/30">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[11px] font-semibold" style={{ color: project.color }}>{project.key}</span>
                      <span className="font-semibold group-hover:underline">{project.name}</span>
                      <span className="ml-auto font-serif text-2xl leading-none">{pct}<span className="text-sm text-muted">%</span></span>
                    </div>
                    <div className="mt-2.5 flex h-2.5 overflow-hidden border border-edge">
                      {STATUSES.map((s) => counts[s.id] > 0 && (
                        <span key={s.id} title={`${s.name}: ${counts[s.id]}`} style={{ width: `${(counts[s.id] / total) * 100}%`, backgroundColor: s.color }} className="border-r border-card last:border-0" />
                      ))}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-3 font-mono text-[10px] text-muted">
                      {STATUSES.map((s) => <span key={s.id}>{s.name.toLowerCase()} {counts[s.id]}</span>)}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-8">
          <Panel title="Team workload">
            <ul className="space-y-3 p-4">
              {stats.workload.map(({ user, count, points }) => (
                <li key={user.id} className="flex items-center gap-3">
                  <Avatar userId={user.id} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className={cx('truncate', user.id === me.id && 'font-semibold')}>{user.name}</span>
                      <span className="font-mono text-[10.5px] text-muted">{count} tickets · {points} pts</span>
                    </div>
                    <div className="mt-1 h-2 bg-sunk">
                      <div className="h-full transition-[width] duration-500" style={{ width: `${(points / stats.maxPoints) * 100}%`, backgroundColor: user.color }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Recent activity">
            <ol className="divide-y divide-hair px-4">
              {activity.slice(0, 10).map((a) => <ActivityItem key={a.id} item={a} />)}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, tone }) {
  return (
    <div className="border-edge p-5 not-last:border-r-[1.5px] max-md:[&:nth-child(2)]:border-r-0 max-md:[&:nth-child(-n+2)]:border-b-[1.5px]">
      <div className="label-eyebrow">{label}</div>
      <div className={cx('mt-2 font-serif text-[44px] leading-none md:text-[56px]', tone === 'accent' && 'text-accent', tone === 'moss' && 'text-moss')}>
        {String(value).padStart(2, '0')}
      </div>
    </div>
  )
}

function Panel({ title, aside, children }) {
  return (
    <section className="anim-rise">
      <div className="mb-2.5 flex items-center gap-3">
        <h2 className="text-[13px] font-bold uppercase tracking-wide">{title}</h2>
        <span className="h-px flex-1 bg-edge" />
        {aside}
      </div>
      <div className="border-[1.5px] border-edge bg-card">{children}</div>
    </section>
  )
}
