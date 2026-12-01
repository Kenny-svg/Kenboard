import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useFilteredColumns } from '@/hooks/useProjectTasks'
import { useTaskRoute } from '@/hooks/useTaskRoute'
import { STATUSES } from '@/lib/constants'
import { SORTERS } from '@/lib/filters'
import { cx } from '@/lib/cx'
import { Avatar } from '@/components/ui/Avatar'
import { DueChip, LabelChip, PriorityGlyph, StatusStamp, TypeGlyph } from '@/components/ui/Glyphs'
import { SelectMenu } from '@/components/ui/Popover'
import { assigneeOptions, priorityOptions, statusOptions } from '@/components/ui/options'

const COLS = [
  { key: 'key', label: 'Key', className: 'w-24' },
  { key: 'title', label: 'Title' },
  { key: 'status', label: 'Status', className: 'w-36', sortable: false },
  { key: 'priority', label: 'Pri', className: 'w-16' },
  { key: 'assignee', label: 'Owner', className: 'w-20' },
  { key: 'due', label: 'Due', className: 'w-24' },
  { key: 'points', label: 'Pts', className: 'w-14 text-right' },
]

export default function ListView({ project }) {
  const { columns } = useFilteredColumns(project.id)
  const sort = useUIStore((s) => s.listSort)
  const setSort = useUIStore((s) => s.setListSort)
  const [collapsed, setCollapsed] = useState({ done: true })

  const groups = useMemo(() => {
    const cmp = SORTERS[sort.key] ?? SORTERS.key
    const dir = sort.dir === 'asc' ? 1 : -1
    return STATUSES.map((s) => ({ status: s, rows: [...columns[s.id]].sort((a, b) => cmp(a, b) * dir) }))
  }, [columns, sort])

  const toggleGroup = (id) => setCollapsed((c) => ({ ...c, [id]: !c[id] }))

  return (
    <div className="px-4 pb-10 md:px-8">
      <div className="space-y-4 md:hidden">
        <MobileSort sort={sort} setSort={setSort} />
        {groups.map(({ status, rows }) => (
          <section key={status.id} className="border-[1.5px] border-edge bg-card shadow-hard-sm">
            <button onClick={() => toggleGroup(status.id)} className="flex w-full items-center gap-2 bg-sunk/50 px-3 py-2.5">
              <ChevronRight size={14} className={cx('transition-transform', !collapsed[status.id] && 'rotate-90')} />
              <StatusStamp status={status.id} compact />
              <span className="font-mono text-[11px] text-muted">{rows.length}</span>
            </button>
            {!collapsed[status.id] && (
              <ul className="divide-y divide-hair border-t border-hair">
                {rows.map((t) => <MobileRow key={t.id} task={t} />)}
                {rows.length === 0 && <li className="px-3 py-3 text-[13px] text-muted">No tickets.</li>}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="hidden border-[1.5px] border-edge bg-card shadow-hard md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b-[1.5px] border-edge bg-paper">
                {COLS.map((c) => (
                  <th key={c.key} className={cx('px-3 py-2 text-left', c.className)}>
                    {c.sortable === false ? (
                      <span className="label-eyebrow">{c.label}</span>
                    ) : (
                      <button onClick={() => setSort(c.key)} className="label-eyebrow inline-flex items-center gap-1 hover:text-ink">
                        {c.label}
                        {sort.key === c.key && (sort.dir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map(({ status, rows }) => (
              <tbody key={status.id}>
                <tr className="border-b border-hair bg-sunk/50">
                  <td colSpan={COLS.length} className="px-2 py-1.5">
                    <button
                      onClick={() => setCollapsed((c) => ({ ...c, [status.id]: !c[status.id] }))}
                      className="flex items-center gap-2"
                    >
                      <ChevronRight size={14} className={cx('transition-transform', !collapsed[status.id] && 'rotate-90')} />
                      <StatusStamp status={status.id} compact />
                      <span className="font-mono text-[11px] text-muted">{rows.length}</span>
                    </button>
                  </td>
                </tr>
                {!collapsed[status.id] && rows.map((t) => <Row key={t.id} task={t} project={project} />)}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </div>
  )
}

function MobileSort({ sort, setSort }) {
  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4">
      <span className="label-eyebrow mr-1 shrink-0">Sort</span>
      {COLS.filter((c) => c.sortable !== false && c.key !== 'title').map((c) => (
        <button
          key={c.key}
          onClick={() => setSort(c.key)}
          className={cx(
            'flex shrink-0 items-center gap-1 border-[1.5px] px-2.5 py-1 font-mono text-[11px]',
            sort.key === c.key ? 'border-edge bg-ink text-paper' : 'border-hair bg-card text-muted',
          )}
        >
          {c.label}
          {sort.key === c.key && (sort.dir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
        </button>
      ))}
    </div>
  )
}

function MobileRow({ task }) {
  const { openTask } = useTaskRoute()
  const isDone = task.status === 'done'
  return (
    <li>
      <button onClick={() => openTask(task.id)} className="flex w-full gap-3 px-3 py-3 text-left active:bg-butter/40">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-[10.5px] text-muted">
            <TypeGlyph type={task.type} size={12} />
            <span className={cx(isDone && 'line-through')}>{task.key}</span>
            <PriorityGlyph priority={task.priority} />
          </div>
          <div className={cx('mt-1 text-[14px] font-medium leading-snug', isDone && 'text-muted')}>{task.title}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <DueChip iso={task.dueDate} status={task.status} className="-ml-1.5" />
            {task.labels.slice(0, 2).map((l) => <LabelChip key={l} id={l} />)}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end justify-between gap-2">
          <Avatar userId={task.assigneeId} />
          {task.points != null && <span className="font-mono text-[11px] text-ink-2">{task.points} pts</span>}
        </div>
      </button>
    </li>
  )
}

function Row({ task, project }) {
  const { openTask } = useTaskRoute()
  const updateTask = useBoardStore((s) => s.updateTask)
  const stop = (e) => e.stopPropagation()

  return (
    <tr onClick={() => openTask(task.id)} className="group cursor-pointer border-b border-hair last:border-b-0 hover:bg-butter/40">
      <td className="px-3 py-2">
        <span className="flex items-center gap-2 font-mono text-[11px] text-muted">
          <TypeGlyph type={task.type} size={13} /> {task.key}
        </span>
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <span className={cx('font-medium', task.status === 'done' && 'text-muted line-through')}>{task.title}</span>
          <span className="hidden gap-1 lg:flex">{task.labels.slice(0, 2).map((l) => <LabelChip key={l} id={l} />)}</span>
        </div>
      </td>
      <td className="px-3 py-2" onClick={stop}>
        <SelectMenu
          title="Move to"
          value={task.status}
          options={statusOptions}
          onChange={(v) => updateTask(task.id, { status: v }, `Move ${task.key}`)}
          trigger={({ toggle }) => <button onClick={toggle}><StatusStamp status={task.status} compact /></button>}
        />
      </td>
      <td className="px-3 py-2" onClick={stop}>
        <SelectMenu
          title="Priority"
          value={task.priority}
          options={priorityOptions}
          width={180}
          onChange={(v) => updateTask(task.id, { priority: v }, `Reprioritise ${task.key}`)}
          trigger={({ toggle }) => <button onClick={toggle} className="p-1 hover:bg-sunk"><PriorityGlyph priority={task.priority} /></button>}
        />
      </td>
      <td className="px-3 py-2" onClick={stop}>
        <SelectMenu
          title="Assign to"
          value={task.assigneeId}
          options={assigneeOptions(project.memberIds)}
          align="end"
          onChange={(v) => updateTask(task.id, { assigneeId: v }, `Reassign ${task.key}`)}
          trigger={({ toggle }) => <button onClick={toggle}><Avatar userId={task.assigneeId} /></button>}
        />
      </td>
      <td className="px-3 py-2"><DueChip iso={task.dueDate} status={task.status} /></td>
      <td className="px-3 py-2 text-right font-mono text-xs">{task.points ?? '—'}</td>
    </tr>
  )
}
