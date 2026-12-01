import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, closestCorners, pointerWithin, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useFilteredColumns } from '@/hooks/useProjectTasks'
import { useTaskRoute } from '@/hooks/useTaskRoute'
import { STATUSES } from '@/lib/constants'
import { cx } from '@/lib/cx'
import { SortableTaskCard, TaskCard } from './TaskCard'

const COL_PREFIX = 'col:'

/** Resolve whatever we're hovering (a column or a card) to a status + optional anchor card. */
function resolveTarget(overId) {
  const id = String(overId)
  if (id.startsWith(COL_PREFIX)) return { status: id.slice(COL_PREFIX.length), anchorId: null }
  const t = useBoardStore.getState().tasks[id]
  return t ? { status: t.status, anchorId: id } : null
}

/**
 * Pointer-first collisions: a card under the pointer wins, then the column under
 * the pointer (drop at the end). closestCorners is only the keyboard / out-of-bounds fallback,
 * since tall columns make it favour cards in neighbouring columns.
 */
function collisionDetection(args) {
  const hits = pointerWithin(args)
  if (!hits.length) return closestCorners(args)
  const card = hits.find((c) => !String(c.id).startsWith(COL_PREFIX))
  if (card) return [card]

  // Over a column but between cards: snap to the nearest card unless we're below the last one.
  const column = hits[0]
  const status = String(column.id).slice(COL_PREFIX.length)
  const { tasks } = useBoardStore.getState()
  const siblings = args.droppableContainers.filter((c) => c.id !== args.active.id && tasks[c.id]?.status === status)
  const lastBottom = Math.max(...siblings.map((c) => args.droppableRects.get(c.id)?.bottom ?? -Infinity))
  if (siblings.length && args.pointerCoordinates && args.pointerCoordinates.y < lastBottom) {
    return closestCenter({ ...args, droppableContainers: siblings })
  }
  return [column]
}

export default function BoardView({ project }) {
  const { columns } = useFilteredColumns(project.id)
  const { openTask } = useTaskRoute()
  const { beginDrag, moveTask, reorderTask, endDrag, cancelDrag } = useBoardStore.getState()
  const [activeId, setActiveId] = useState(null)
  const fromStatus = useRef(null)
  const activeTask = useBoardStore((s) => (activeId ? s.tasks[activeId] : null))

  const scrollerRef = useRef(null)
  const [visibleCol, setVisibleCol] = useState(0)

  // Touch needs a long-press so a normal swipe still scrolls the board.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onScroll = () => {
    const el = scrollerRef.current
    const first = el?.firstElementChild
    if (!first) return
    const step = first.getBoundingClientRect().width + 16
    setVisibleCol(Math.min(STATUSES.length - 1, Math.round(el.scrollLeft / step)))
  }
  const pagerRef = useRef(null)
  useEffect(() => {
    pagerRef.current?.children[visibleCol]?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' })
  }, [visibleCol])
  const jumpTo = (i) => scrollerRef.current?.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })

  const onDragStart = ({ active }) => {
    setActiveId(active.id)
    fromStatus.current = useBoardStore.getState().tasks[active.id].status
    beginDrag()
  }

  // Cross-column moves happen live while hovering, so the target column opens a gap.
  const onDragOver = ({ active, over }) => {
    if (!over) return
    const target = resolveTarget(over.id)
    const current = useBoardStore.getState().tasks[active.id]
    if (target && current && target.status !== current.status) {
      moveTask(active.id, target.status, target.anchorId)
    }
  }

  const onDragEnd = ({ active, over }) => {
    const target = over && resolveTarget(over.id)
    const current = useBoardStore.getState().tasks[active.id]
    if (target?.status === current.status) {
      if (target.anchorId && target.anchorId !== active.id) {
        reorderTask(project.id, current.status, active.id, target.anchorId)
      } else if (!target.anchorId && fromStatus.current === current.status) {
        moveTask(active.id, current.status, null)
      }
    }
    endDrag(active.id, fromStatus.current)
    setActiveId(null)
  }

  const onDragCancel = () => {
    cancelDrag()
    setActiveId(null)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="flex h-full flex-col">
        <nav ref={pagerRef} className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-4 pb-3 md:hidden" aria-label="Columns">
          {STATUSES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => jumpTo(i)}
              className={cx(
                'flex shrink-0 items-center gap-1.5 border-[1.5px] px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider',
                visibleCol === i ? 'border-edge bg-ink text-paper' : 'border-hair bg-card text-muted',
              )}
            >
              <span className="size-1.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.name}
              <span className="opacity-70">{columns[s.id].length}</span>
            </button>
          ))}
        </nav>
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="max-md:no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 pt-1 md:snap-none md:px-8 md:pb-6"
        >
          {STATUSES.map((status, i) => (
            <Column key={status.id} status={status} index={i} tasks={columns[status.id]} project={project} onOpen={openTask} />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
        {activeTask ? <TaskCard task={activeTask} overlay /> : null}
      </DragOverlay>
    </DndContext>
  )
}

function Column({ status, index, tasks, project, onOpen }) {
  const { setNodeRef, isOver } = useDroppable({ id: `${COL_PREFIX}${status.id}` })
  const openComposer = useUIStore((s) => s.openComposer)
  const total = useBoardStore((s) => s.order[project.id]?.[status.id]?.length ?? 0)
  const points = tasks.reduce((sum, t) => sum + (t.points ?? 0), 0)
  const overWip = status.wip && total > status.wip
  const add = useCallback(() => openComposer({ projectId: project.id, status: status.id }), [openComposer, project.id, status.id])

  return (
    <section className="flex h-full w-[calc(100vw-2.5rem)] max-w-[340px] shrink-0 snap-start flex-col md:w-[296px]">
      <header className="mb-2.5 flex items-end gap-2 px-0.5">
        <span className="font-serif text-[34px] leading-[0.8] text-ink/15 carbon:text-ink/20">{String(index + 1).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="size-2.5 border-[1.5px]" style={{ borderColor: status.color, backgroundColor: status.id === 'done' ? status.color : 'transparent' }} />
            <h2 className="truncate text-[13px] font-bold uppercase tracking-wide">{status.name}</h2>
            <span className={cx('font-mono text-[11px]', overWip ? 'bg-accent px-1 text-[#1c1a15]' : 'text-muted')}>
              {tasks.length !== total ? `${tasks.length}/${total}` : total}
              {status.wip ? <span className="opacity-60"> · wip {status.wip}</span> : null}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-muted">{points} pts</div>
        </div>
        <button onClick={add} className="grid size-9 place-items-center border-[1.5px] border-transparent hover:border-edge hover:bg-card md:size-7" aria-label={`Add to ${status.name}`}>
          <Plus size={15} />
        </button>
      </header>

      <div
        className="h-[3px]"
        style={{ background: `repeating-linear-gradient(90deg, ${status.color} 0 8px, transparent 8px 12px)` }}
      />

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cx(
            'dot-grid flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto border-x-[1.5px] border-b-[1.5px] border-dashed p-2.5 transition-colors',
            isOver ? 'border-edge bg-sunk/70' : 'border-hair bg-sunk/30',
          )}
        >
          {tasks.map((t) => <SortableTaskCard key={t.id} task={t} onOpen={onOpen} />)}
          {tasks.length === 0 && (
            <button
              onClick={add}
              className="grid flex-1 place-items-center py-10 text-center text-muted hover:text-ink"
            >
              <span>
                <span className="block text-sm font-medium">No tickets</span>
                <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-widest">Drag a ticket here or add one</span>
              </span>
            </button>
          )}
        </div>
      </SortableContext>
    </section>
  )
}
