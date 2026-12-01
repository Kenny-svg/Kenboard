import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Inbox, LayoutGrid, LogOut, MoonStar, Plus, RotateCcw, Search, Sun } from 'lucide-react'
import { useUIStore } from '@/store/uiStore'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { cx } from '@/lib/cx'
import { Modal } from './ui/Modal'
import { Kbd, StatusStamp, TypeGlyph } from './ui/Glyphs'

export function CommandPalette() {
  const open = useUIStore((s) => s.paletteOpen)
  const setOpen = useUIStore((s) => s.setPaletteOpen)
  return (
    <Modal open={open} onClose={() => setOpen(false)} align="top" className="max-w-[600px]">
      {open && <Palette onClose={() => setOpen(false)} />}
    </Modal>
  )
}

function Palette({ onClose }) {
  const navigate = useNavigate()
  const tasks = useBoardStore((s) => s.tasks)
  const projects = useBoardStore((s) => s.projects)
  const theme = useUIStore((s) => s.theme)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef(null)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const hit = (s) => !q || s.toLowerCase().includes(q)
    const { toggleTheme, openComposer } = useUIStore.getState()

    const actions = [
      { id: 'new', label: 'Create ticket', icon: <Plus size={15} />, hint: 'C', run: () => openComposer() },
      { id: 'home', label: 'Go to overview', icon: <LayoutGrid size={15} />, run: () => navigate('/') },
      { id: 'mine', label: 'Go to my work', icon: <Inbox size={15} />, run: () => navigate('/my-work') },
      { id: 'theme', label: theme === 'bone' ? 'Switch to Carbon (dark)' : 'Switch to Bone (light)', icon: theme === 'bone' ? <MoonStar size={15} /> : <Sun size={15} />, run: toggleTheme },
      {
        id: 'reset', label: 'Reset demo data', icon: <RotateCcw size={15} />,
        run: () => { useBoardStore.getState().resetDemo(); toast('Demo data restored') },
      },
      { id: 'logout', label: 'Sign out', icon: <LogOut size={15} />, run: () => useAuthStore.getState().logout() },
    ].filter((a) => hit(a.label))

    const projectItems = Object.values(projects)
      .filter((p) => hit(p.name) || hit(p.key))
      .map((p) => ({
        id: p.id, label: p.name, hint: p.key,
        icon: <span className="size-3 border-[1.5px] border-edge" style={{ backgroundColor: p.color }} />,
        run: () => navigate(`/p/${p.key}`),
      }))

    const taskItems = q
      ? Object.values(tasks)
          .filter((t) => t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q))
          .slice(0, 8)
          .map((t) => ({
            id: t.id, label: t.title, hint: t.key, icon: <TypeGlyph type={t.type} />,
            extra: <StatusStamp status={t.status} compact />,
            run: () => navigate(`/p/${projects[t.projectId].key}?task=${t.id}`),
          }))
      : []

    return [
      { title: 'Tickets', items: taskItems },
      { title: 'Projects', items: projectItems },
      { title: 'Commands', items: actions },
    ].filter((g) => g.items.length)
  }, [query, tasks, projects, theme, navigate])

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups])
  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const run = (item) => { onClose(); item?.run() }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, flat.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    if (e.key === 'Enter') { e.preventDefault(); run(flat[active]) }
  }

  let cursor = -1
  return (
    <div onKeyDown={onKeyDown}>
      <div className="flex items-center gap-3 border-b-[1.5px] border-edge px-4">
        <Search size={17} className="text-muted" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tickets, projects, and commands"
          className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
        <Kbd>esc</Kbd>
      </div>
      <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-1.5">
        {groups.map((g) => (
          <div key={g.title} className="mb-1">
            <div className="label-eyebrow px-2.5 pb-1 pt-2">{g.title}</div>
            {g.items.map((item) => {
              cursor += 1
              const idx = cursor
              const isActive = idx === active
              return (
                <button
                  key={item.id}
                  data-active={isActive}
                  onMouseMove={() => setActive(idx)}
                  onClick={() => run(item)}
                  className={cx('flex w-full items-center gap-3 px-2.5 py-2 text-left text-sm', isActive ? 'bg-ink text-paper' : 'text-ink')}
                >
                  <span className="grid w-5 place-items-center">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.extra}
                  {item.hint && <span className={cx('font-mono text-[10.5px]', isActive ? 'text-paper/70' : 'text-muted')}>{item.hint}</span>}
                  {isActive && <CornerDownLeft size={13} />}
                </button>
              )
            })}
          </div>
        ))}
        {!flat.length && (
          <div className="px-3 py-10 text-center">
            <div className="text-sm font-medium">No results</div>
            <div className="mt-1 text-sm text-muted">Search by ticket key (e.g. KEN-3) or title.</div>
          </div>
        )}
      </div>
    </div>
  )
}
