import { useBoardStore } from '@/store/boardStore'
import { useTaskRoute } from '@/hooks/useTaskRoute'
import { cx } from '@/lib/cx'
import { Avatar } from './ui/Avatar'
import { DueChip, PriorityGlyph, StatusStamp, TypeGlyph } from './ui/Glyphs'

export function TaskRow({ task, showAssignee = false }) {
  const project = useBoardStore((s) => s.projects[task.projectId])
  const { openTask } = useTaskRoute()
  return (
    <button
      onClick={() => openTask(task.id)}
      className="group flex w-full items-center gap-3 border-b border-hair px-3 py-2.5 text-left last:border-b-0 hover:bg-butter/40"
    >
      <span className="h-8 w-1 shrink-0 sm:h-6" style={{ backgroundColor: project?.color }} />
      <span className="hidden sm:inline-flex"><TypeGlyph type={task.type} size={13} /></span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-muted sm:w-16 sm:shrink-0">
          <span className="sm:hidden"><TypeGlyph type={task.type} size={11} /></span>
          {task.key}
        </span>
        <span className={cx('min-w-0 truncate text-sm font-medium', task.status === 'done' && 'text-muted line-through')}>{task.title}</span>
      </span>
      <span className="hidden sm:inline-flex"><StatusStamp status={task.status} compact /></span>
      <PriorityGlyph priority={task.priority} />
      <span className="text-right sm:w-[72px]"><DueChip iso={task.dueDate} status={task.status} /></span>
      {showAssignee && <Avatar userId={task.assigneeId} size="xs" />}
    </button>
  )
}
