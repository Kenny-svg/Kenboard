import { Link } from 'react-router-dom'
import { useBoardStore } from '@/store/boardStore'
import { userById } from '@/data/users'
import { priorityById, statusById } from '@/lib/constants'
import { ago } from '@/lib/dates'
import { Avatar } from './ui/Avatar'

function Verb({ item, compact }) {
  switch (item.kind) {
    case 'created': return compact ? 'created this ticket' : 'created'
    case 'deleted': return 'deleted'
    case 'comment': return compact ? 'commented' : 'commented on'
    case 'attached': return <>attached <b className="font-semibold">{item.title}</b>{compact ? '' : ' to'}</>
    case 'assigned': return item.to ? <>assigned to <b className="font-semibold">{userById[item.to]?.name.split(' ')[0]}</b></> : 'unassigned'
    case 'priority': return <>changed priority to <b className="font-semibold">{priorityById[item.to]?.name}</b></>
    case 'status':
      return (
        <>moved to <b className="font-semibold" style={{ color: statusById[item.to]?.color }}>{statusById[item.to]?.name}</b></>
      )
    default: return 'updated'
  }
}

export function ActivityItem({ item, compact = false }) {
  const project = useBoardStore((s) => s.projects[item.projectId])
  const exists = useBoardStore((s) => Boolean(s.tasks[item.taskId]))
  const actor = userById[item.actorId]
  const keyEl = exists && project
    ? <Link to={`/p/${project.key}?task=${item.taskId}`} className="font-mono text-[11px] font-semibold underline decoration-hair decoration-2 underline-offset-2 hover:decoration-accent">{item.taskKey}</Link>
    : <span className="font-mono text-[11px] text-muted line-through">{item.taskKey}</span>

  if (compact) {
    return (
      <li className="relative py-1.5 text-[13px] text-ink-2">
        <span className="absolute -left-[21px] top-[11px] size-2 rotate-45 border border-edge bg-paper" />
        <b className="font-semibold text-ink">{actor?.name.split(' ')[0] ?? 'System'}</b> <Verb item={item} compact />
        <span className="ml-2 font-mono text-[10px] text-muted">{ago(item.at)}</span>
      </li>
    )
  }

  return (
    <li className="flex items-start gap-3 py-2.5">
      <Avatar userId={item.actorId} size="sm" />
      <div className="min-w-0 flex-1 text-[13px] leading-snug text-ink-2">
        <b className="font-semibold text-ink">{actor?.name ?? 'System'}</b> <Verb item={item} /> {keyEl}
        {item.kind === 'deleted' && item.title && <span className="block truncate text-xs text-muted">“{item.title}”</span>}
        <div className="font-mono text-[10px] text-muted">{ago(item.at)}</div>
      </div>
    </li>
  )
}
