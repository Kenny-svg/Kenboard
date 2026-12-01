import { NavLink, useMatch } from 'react-router-dom'
import { Inbox, LayoutGrid, Menu, Plus, Search } from 'lucide-react'
import { useBoardStore, selectProjectByKey } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { cx } from '@/lib/cx'

const item = 'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium uppercase tracking-wider'

export function MobileNav() {
  const match = useMatch('/p/:projectKey')
  const project = useBoardStore(selectProjectByKey(match?.params.projectKey))
  const { openComposer, setPaletteOpen, setNavOpen } = useUIStore.getState()
  const tab = ({ isActive }) => cx(item, isActive ? 'text-ink' : 'text-muted')

  return (
    <nav className="flex shrink-0 items-stretch border-t-[1.5px] border-edge bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <NavLink to="/" end className={tab}><LayoutGrid size={19} /> Home</NavLink>
      <NavLink to="/my-work" className={tab}><Inbox size={19} /> My work</NavLink>
      <div className="flex flex-1 items-start justify-center">
        <button
          onClick={() => openComposer({ projectId: project?.id })}
          className="-mt-5 grid size-13 place-items-center border-[1.5px] border-edge bg-accent text-[#1c1a15] shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          aria-label="New ticket"
        >
          <Plus size={24} strokeWidth={2.5} />
        </button>
      </div>
      <button onClick={() => setPaletteOpen(true)} className={cx(item, 'text-muted')}><Search size={19} /> Search</button>
      <button onClick={() => setNavOpen(true)} className={cx(item, match ? 'text-ink' : 'text-muted')}><Menu size={19} /> Projects</button>
    </nav>
  )
}
