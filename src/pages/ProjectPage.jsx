import { useParams, useSearchParams } from 'react-router-dom'
import { Columns3, Rows3, Search, X } from 'lucide-react'
import { useBoardStore, selectProjectByKey } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'
import { useFilteredColumns, useProjectFilters } from '@/hooks/useProjectTasks'
import { isFiltering } from '@/lib/filters'
import { cx } from '@/lib/cx'
import { Avatar, AvatarStack } from '@/components/ui/Avatar'
import { SelectMenu } from '@/components/ui/Popover'
import { Kbd } from '@/components/ui/Glyphs'
import { labelOptions, priorityOptions, typeOptions } from '@/components/ui/options'
import BoardView from '@/components/board/BoardView'
import ListView from '@/components/list/ListView'
import { BoardSkeleton, ListSkeleton, LoadingNote } from '@/components/ui/Skeleton'
import { useQuery } from '@/hooks/useQuery'
import NotFound from './NotFound'

const VIEWS = [
  { id: 'board', label: 'Board', icon: Columns3 },
  { id: 'list', label: 'List', icon: Rows3 },
]

export default function ProjectPage() {
  const { projectKey } = useParams()
  const project = useBoardStore(selectProjectByKey(projectKey))
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' ? 'list' : 'board'
  const { isLoading } = useQuery(project ? `project:${project.id}` : null, { min: 600, max: 1200 })

  if (!project) return <NotFound />

  const setView = (v) => setParams((p) => { const n = new URLSearchParams(p); n.set('view', v); return n })

  return (
    <div className="flex h-full flex-col">
      <header className="px-4 pt-5 md:px-8 md:pt-7">
        <div className="flex items-end gap-x-6 gap-y-3 md:flex-wrap">
          <div className="min-w-0 flex-1 md:flex-none">
            <div className="flex min-w-0 items-center gap-2">
              <span className="size-3 shrink-0 border-[1.5px] border-edge" style={{ backgroundColor: project.color }} />
              <span className="font-mono text-[11px] font-semibold tracking-wider">{project.key}</span>
              <span className="hidden text-muted sm:inline">·</span>
              <span className="hidden truncate text-sm text-muted sm:inline">{project.description}</span>
            </div>
            <h1 className="mt-1.5 truncate font-serif text-[34px] leading-none md:text-[48px]">{project.name}</h1>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-4">
            <span className="hidden sm:flex"><AvatarStack ids={project.memberIds} /></span>
            <nav className="flex border-[1.5px] border-edge bg-card p-0.5">
              {VIEWS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  aria-label={label}
                  className={cx('flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium md:px-3 md:py-1', view === id ? 'bg-ink text-paper' : 'text-muted hover:text-ink')}
                >
                  <Icon size={14} /> <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
        <FilterBar project={project} loading={isLoading} />
      </header>

      <div className={cx('min-h-0 flex-1', view === 'board' ? 'overflow-hidden' : 'overflow-visible')}>
        {isLoading
          ? view === 'board' ? <BoardSkeleton /> : <ListSkeleton />
          : view === 'board' ? <BoardView project={project} /> : <ListView project={project} />}
      </div>
    </div>
  )
}

function FilterBar({ project, loading }) {
  const filters = useProjectFilters(project.id)
  const setFilter = useUIStore((s) => s.setFilter)
  const clearFilters = useUIStore((s) => s.clearFilters)
  const me = useAuthStore((s) => s.user)
  const { visible, total } = useFilteredColumns(project.id)
  const set = (k) => (v) => setFilter(project.id, k, v)
  const toggleAssignee = (id) =>
    set('assignees')(filters.assignees.includes(id) ? filters.assignees.filter((x) => x !== id) : [...filters.assignees, id])
  const active = isFiltering(filters)

  const chip = (on) =>
    cx('inline-flex h-9 shrink-0 items-center gap-1.5 border-[1.5px] px-2.5 text-xs font-medium md:h-8', on ? 'border-edge bg-ink text-paper' : 'border-edge bg-card hover:bg-sunk')

  return (
    <div className="my-4 flex flex-col gap-2 md:my-5 md:flex-row md:flex-wrap md:items-center">
      <label className="flex h-10 w-full items-center gap-2 border-[1.5px] border-edge bg-card px-2.5 focus-within:shadow-hard-sm md:h-8 md:w-60">
        <Search size={14} className="text-muted" />
        <input
          id="board-search"
          value={filters.q}
          onChange={(e) => set('q')(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()}
          placeholder="Filter by title or key"
          className="w-full bg-transparent text-base outline-none placeholder:text-muted md:text-xs"
        />
        {filters.q
          ? <button onClick={() => set('q')('')} className="text-muted md:hidden" aria-label="Clear search"><X size={15} /></button>
          : <span className="hidden md:inline"><Kbd>/</Kbd></span>}
      </label>

      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:contents">
        <div className="flex shrink-0 items-center gap-1 border-[1.5px] border-edge bg-card px-1.5 py-[5px] md:py-[3px]">
          {project.memberIds.map((id) => (
            <button
              key={id}
              onClick={() => toggleAssignee(id)}
              className={cx('rounded-full transition-[transform,opacity]', filters.assignees.length && !filters.assignees.includes(id) ? 'opacity-30 hover:opacity-70' : 'hover:-translate-y-0.5')}
            >
              <Avatar userId={id} size="sm" ring={filters.assignees.includes(id)} />
            </button>
          ))}
          <button
            onClick={() => toggleAssignee('none')}
            className={cx(filters.assignees.length && !filters.assignees.includes('none') && 'opacity-30')}
            title="Unassigned"
          >
            <Avatar userId={null} size="sm" />
          </button>
        </div>

        <button onClick={() => set('assignees')(filters.assignees.length === 1 && filters.assignees[0] === me.id ? [] : [me.id])} className={chip(filters.assignees.length === 1 && filters.assignees[0] === me.id)}>
          Only mine
        </button>

        <SelectMenu title="Priority" multiple value={filters.priorities} options={priorityOptions} onChange={set('priorities')} width={190}
          trigger={({ toggle }) => <button onClick={toggle} className={chip(filters.priorities.length)}>Priority{filters.priorities.length ? ` · ${filters.priorities.length}` : ''}</button>} />
        <SelectMenu title="Type" multiple value={filters.types} options={typeOptions} onChange={set('types')} width={180}
          trigger={({ toggle }) => <button onClick={toggle} className={chip(filters.types.length)}>Type{filters.types.length ? ` · ${filters.types.length}` : ''}</button>} />
        <SelectMenu title="Labels" multiple value={filters.labels} options={labelOptions} onChange={set('labels')} width={190}
          trigger={({ toggle }) => <button onClick={toggle} className={chip(filters.labels.length)}>Labels{filters.labels.length ? ` · ${filters.labels.length}` : ''}</button>} />

        {active && (
          <button onClick={() => clearFilters(project.id)} className="inline-flex h-8 shrink-0 items-center gap-1 px-2 text-xs font-medium text-accent hover:underline">
            <X size={13} /> Clear
          </button>
        )}
        <span className="ml-auto shrink-0 whitespace-nowrap pl-2 font-mono text-[11px] text-muted">
          {loading ? <LoadingNote>Loading tickets</LoadingNote> : active ? `${visible} of ${total}` : `${total} tickets`}
        </span>
      </div>
    </div>
  )
}
