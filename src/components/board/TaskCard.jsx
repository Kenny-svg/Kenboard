import { memo } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MessageSquare, ListChecks, Paperclip } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { DueChip, LabelChip, PriorityGlyph, TypeGlyph } from '@/components/ui/Glyphs'
import { cx } from '@/lib/cx'

export const TaskCard = memo(function TaskCard({ task, overlay = false, dimmed = false, onOpen, ...rest }) {
  const doneSubs = task.subtasks.filter((s) => s.done).length
  const isDone = task.status === 'done'

  return (
    <article
      {...rest}
      onClick={() => onOpen?.(task.id)}
      className={cx(
        'group relative cursor-grab touch-manipulation select-none border-[1.5px] border-edge bg-card p-3 text-left outline-none [-webkit-touch-callout:none] active:cursor-grabbing',
        'transition-[transform,box-shadow] duration-100 focus-visible:shadow-hard pointer-fine:hover:-translate-x-px pointer-fine:hover:-translate-y-px pointer-fine:hover:shadow-hard',
        overlay && 'rotate-[-2.5deg] scale-[1.03] shadow-hard-lg',
        dimmed && 'opacity-0',
      )}
    >
      {task.priority === 'urgent' && !isDone && (
        <span className="absolute -left-[1.5px] top-3 h-6 w-[4px] bg-accent" aria-hidden />
      )}

      <header className="mb-1.5 flex items-center gap-2">
        <TypeGlyph type={task.type} size={13} />
        <span className={cx('font-mono text-[10.5px] font-medium tracking-wide text-muted', isDone && 'line-through')}>
          {task.key}
        </span>
        <span className="ml-auto"><PriorityGlyph priority={task.priority} /></span>
      </header>

      <h3 className={cx('text-[14px] font-medium leading-snug text-ink', isDone && 'text-muted')}>{task.title}</h3>

      {task.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.map((l) => <LabelChip key={l} id={l} />)}
        </div>
      )}

      <footer className="mt-3 flex items-center gap-2.5 border-t border-dashed border-hair pt-2 text-muted">
        <DueChip iso={task.dueDate} status={task.status} className="-ml-1.5" />
        {task.subtasks.length > 0 && (
          <span className={cx('inline-flex items-center gap-1 font-mono text-[10.5px]', doneSubs === task.subtasks.length && 'text-moss')}>
            <ListChecks size={12} /> {doneSubs}/{task.subtasks.length}
          </span>
        )}
        {task.attachments?.length > 0 && (
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px]">
            <Paperclip size={12} /> {task.attachments.length}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px]">
            <MessageSquare size={12} /> {task.comments.length}
          </span>
        )}
        <span className="ml-auto flex items-center gap-2">
          {task.points != null && (
            <span className="grid size-5 place-items-center rounded-full border border-hair font-mono text-[10px] text-ink-2">{task.points}</span>
          )}
          <Avatar userId={task.assigneeId} size="sm" />
        </span>
      </footer>
    </article>
  )
})

export function SortableTaskCard({ task, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { status: task.status },
  })
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cx(isDragging && 'border-[1.5px] border-dashed border-muted bg-sunk/60')}
    >
      <TaskCard task={task} onOpen={onOpen} dimmed={isDragging} {...attributes} {...listeners} />
    </div>
  )
}
