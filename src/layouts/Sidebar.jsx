import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Inbox, LayoutGrid, LogOut, Plus, X } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { PROJECT_SWATCHES } from '@/lib/constants'
import { cx } from '@/lib/cx'
import { Avatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Skeleton'
import { useQuery } from '@/hooks/useQuery'

export function Logo({ inverted = true }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={cx('grid size-8 place-items-center border-[1.5px] bg-accent font-mono text-[13px] font-bold text-[#1c1a15]', inverted ? 'border-side-ink shadow-[2px_2px_0_0_var(--side-ink)]' : 'border-edge shadow-hard-sm')}>
        K/
      </span>
      <span className="font-serif text-[26px] italic leading-none">KenBoard</span>
    </span>
  )
}

export function Sidebar() {
  const navOpen = useUIStore((s) => s.navOpen)
  const setNavOpen = useUIStore((s) => s.setNavOpen)
  const location = useLocation()

  useEffect(() => setNavOpen(false), [location.pathname, setNavOpen])

  useEffect(() => {
    if (!navOpen) return
    const onKey = (e) => e.key === 'Escape' && setNavOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navOpen, setNavOpen])

  return (
    <>
      <aside className="hidden w-[248px] shrink-0 flex-col bg-side text-side-ink md:flex">
        <SidebarContent />
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-[65] md:hidden">
          <div className="anim-fade absolute inset-0 bg-[#1c1a15]/50" onClick={() => setNavOpen(false)} />
          <aside className="anim-nav relative flex h-full w-[82vw] max-w-[300px] flex-col bg-side pb-[env(safe-area-inset-bottom)] text-side-ink shadow-[6px_0_0_0_var(--accent)]">
            <button
              onClick={() => setNavOpen(false)}
              className="absolute right-3 top-5 grid size-9 place-items-center text-side-muted hover:text-side-ink"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}

function SidebarContent() {
  const projects = useBoardStore((s) => s.projects)
  const tasks = useBoardStore((s) => s.tasks)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [adding, setAdding] = useState(false)
  const { isLoading } = useQuery('workspace', { min: 400, max: 800 })

  const { openByProject, mine } = useMemo(() => {
    const openByProject = {}
    let mine = 0
    for (const t of Object.values(tasks)) {
      if (t.status === 'done') continue
      openByProject[t.projectId] = (openByProject[t.projectId] ?? 0) + 1
      if (t.assigneeId === user?.id) mine++
    }
    return { openByProject, mine }
  }, [tasks, user?.id])

  const navCls = ({ isActive }) =>
    cx(
      'flex items-center gap-3 px-3 py-2.5 text-[14px] transition-colors md:py-2 md:text-[13.5px]',
      isActive ? 'bg-side-ink text-side font-semibold' : 'text-side-ink/85 hover:bg-side-hair',
    )

  return (
    <>
      <div className="px-5 pb-6 pt-5"><Logo /></div>

      <nav className="space-y-0.5 px-3">
        <NavLink to="/" end className={navCls}><LayoutGrid size={16} /> Overview</NavLink>
        <NavLink to="/my-work" className={navCls}>
          <Inbox size={16} /> My work
          <span className="ml-auto font-mono text-[10.5px] opacity-70">{mine}</span>
        </NavLink>
      </nav>

      <div className="mt-7 flex items-center justify-between px-6 pb-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-side-muted">Projects</span>
        <button onClick={() => setAdding((a) => !a)} className="text-side-muted hover:text-side-ink" aria-label="New project">
          {adding ? <X size={14} /> : <Plus size={14} />}
        </button>
      </div>
      {adding && <NewProjectForm onDone={() => setAdding(false)} />}

      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3">
        {isLoading && [0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5">
            <span className="size-3 animate-pulse bg-side-hair" />
            <span className="h-2.5 animate-pulse bg-side-hair" style={{ width: `${55 + i * 12}%` }} />
          </div>
        ))}
        {!isLoading && Object.values(projects).map((p) => (
          <NavLink key={p.id} to={`/p/${p.key}`} className={navCls}>
            <span className="size-3 shrink-0 border-[1.5px] border-current" style={{ backgroundColor: p.color }} />
            <span className="truncate">{p.name}</span>
            <span className="ml-auto font-mono text-[10.5px] opacity-60">{openByProject[p.id] ?? 0}</span>
          </NavLink>
        ))}
      </nav>

      <div className="m-3 border border-side-hair p-3">
        <div className="flex items-center gap-3">
          <Avatar userId={user?.id} size="md" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{user?.name}</div>
            <div className="truncate font-mono text-[10px] text-side-muted">{user?.role}</div>
          </div>
          <button onClick={logout} title="Sign out" className="text-side-muted hover:text-accent">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </>
  )
}

function NewProjectForm({ onDone }) {
  const navigate = useNavigate()
  const projects = useBoardStore((s) => s.projects)
  const createProject = useBoardStore((s) => s.createProject)
  const [name, setName] = useState('')
  const [color, setColor] = useState(PROJECT_SWATCHES[3])
  const [saving, setSaving] = useState(false)
  const key = name.trim().split(/\s+/).map((w) => w[0]).join('').concat(name.replace(/\s/g, '').slice(1, 3)).slice(0, 3).toUpperCase()
  const taken = Object.values(projects).some((p) => p.key === key)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim() || taken || saving) return
    setSaving(true)
    const p = await createProject({ name: name.trim(), key, color })
    toast({ title: `${p.name} created`, description: `Ticket prefix: ${p.key}` })
    onDone()
    navigate(`/p/${p.key}`)
  }

  return (
    <form onSubmit={submit} className="anim-rise mx-3 mb-3 border border-side-hair p-3">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Project name"
        className="w-full border-b border-side-hair bg-transparent pb-1.5 text-sm outline-none placeholder:text-side-muted"
      />
      <div className="mt-2.5 flex items-center gap-1.5">
        {PROJECT_SWATCHES.map((c) => (
          <button
            type="button" key={c} onClick={() => setColor(c)}
            className={cx('size-4 border-[1.5px]', color === c ? 'border-side-ink' : 'border-transparent')}
            style={{ backgroundColor: c }}
          />
        ))}
        <span className={cx('ml-auto font-mono text-[10.5px]', taken ? 'text-accent' : 'text-side-muted')}>{key || '···'}{taken && ' taken'}</span>
      </div>
      <button disabled={!name.trim() || taken || saving} className="mt-3 flex w-full items-center justify-center gap-2 bg-side-ink py-1.5 text-xs font-semibold text-side disabled:opacity-40">
        {saving ? <><Spinner size={12} /> Creating…</> : 'Create project'}
      </button>
    </form>
  )
}
