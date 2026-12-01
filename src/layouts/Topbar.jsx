import { useEffect, useState } from 'react'
import { Link, useMatch } from 'react-router-dom'
import { Check, MoonStar, Plus, Redo2, Search, Sun, Undo2 } from 'lucide-react'
import { useSyncStore } from '@/store/syncStore'
import { useBoardStore, selectCanRedo, selectCanUndo, selectProjectByKey } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useHistoryActions } from '@/hooks/useHistoryActions'
import { Spinner } from '@/components/ui/Skeleton'
import { Kbd } from '@/components/ui/Glyphs'

export function Topbar() {
  const match = useMatch('/p/:projectKey')
  const project = useBoardStore(selectProjectByKey(match?.params.projectKey))
  const canUndo = useBoardStore(selectCanUndo)
  const canRedo = useBoardStore(selectCanRedo)
  const theme = useUIStore((s) => s.theme)
  const { toggleTheme, setPaletteOpen, openComposer } = useUIStore.getState()
  const { undo, redo } = useHistoryActions()

  return (
    <header className="flex h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center gap-3 border-b-[1.5px] border-edge bg-paper px-4 pt-[env(safe-area-inset-top)] md:px-8">
      <Link to="/" className="flex items-center gap-2 md:hidden" aria-label="KenBoard home">
        <span className="grid size-8 place-items-center border-[1.5px] border-edge bg-accent font-mono text-[13px] font-bold text-[#1c1a15] shadow-hard-sm">K/</span>
        <span className="font-serif text-[22px] italic leading-none">KenBoard</span>
      </Link>

      <button
        onClick={() => setPaletteOpen(true)}
        className="hidden h-9 w-full max-w-md items-center gap-2.5 border-[1.5px] border-edge bg-card px-3 text-left text-sm text-muted hover:shadow-hard-sm md:flex"
      >
        <Search size={15} />
        <span className="flex-1 truncate">Search</span>
        <span className="flex items-center gap-0.5"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
      </button>

      <div className="ml-auto flex items-center gap-1 md:gap-1.5">
        <SyncStatus />
        <button onClick={undo} disabled={!canUndo} className="btn-ghost h-9 px-2" title="Undo (⌘Z)" aria-label="Undo"><Undo2 size={16} /></button>
        <button onClick={redo} disabled={!canRedo} className="btn-ghost hidden h-9 px-2 sm:inline-flex" title="Redo (⌘⇧Z)" aria-label="Redo"><Redo2 size={16} /></button>
        <button onClick={toggleTheme} className="btn-ghost h-9 px-2" title={theme === 'bone' ? 'Carbon theme' : 'Bone theme'} aria-label="Toggle theme">
          {theme === 'bone' ? <MoonStar size={16} /> : <Sun size={16} />}
        </button>
        <button onClick={() => openComposer({ projectId: project?.id })} className="btn-primary ml-1 hidden md:inline-flex">
          <Plus size={16} strokeWidth={2.5} /> New ticket
          <Kbd className="ml-1 border-[#1c1a15]/40">C</Kbd>
        </button>
      </div>
    </header>
  )
}

function SyncStatus() {
  const pending = useSyncStore((s) => s.pending)
  const lastSavedAt = useSyncStore((s) => s.lastSavedAt)
  const [showSaved, setShowSaved] = useState(false)

  useEffect(() => {
    if (pending || !lastSavedAt) return
    setShowSaved(true)
    const t = setTimeout(() => setShowSaved(false), 1800)
    return () => clearTimeout(t)
  }, [pending, lastSavedAt])

  if (!pending && !showSaved) return null
  return (
    <span role="status" className="anim-fade mr-1 inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-muted md:mr-2">
      {pending ? <Spinner size={12} /> : <Check size={12} className="text-moss" />}
      <span className="hidden sm:inline">{pending ? 'Saving…' : 'Saved'}</span>
    </span>
  )
}
