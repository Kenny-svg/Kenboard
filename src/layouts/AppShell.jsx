import { useEffect } from 'react'
import { Outlet, useMatch } from 'react-router-dom'
import { useBoardStore, selectProjectByKey } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { useHistoryActions, isTypingTarget } from '@/hooks/useHistoryActions'
import { TaskDrawer } from '@/components/task/TaskDrawer'
import { TaskComposer } from '@/components/task/TaskComposer'
import { CommandPalette } from '@/components/CommandPalette'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { MobileNav } from './MobileNav'

export function AppShell() {
  const match = useMatch('/p/:projectKey')
  const project = useBoardStore(selectProjectByKey(match?.params.projectKey))
  useGlobalShortcuts(project?.id)

  return (
    <div className="flex h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
        <MobileNav />
      </div>
      <TaskDrawer />
      <TaskComposer />
      <CommandPalette />
    </div>
  )
}

function useGlobalShortcuts(projectId) {
  const { undo, redo } = useHistoryActions()

  useEffect(() => {
    const onKey = (e) => {
      const ui = useUIStore.getState()
      const mod = e.metaKey || e.ctrlKey
      const key = e.key.toLowerCase()

      if (mod && key === 'k') {
        e.preventDefault()
        ui.setPaletteOpen(!ui.paletteOpen)
        return
      }
      if (isTypingTarget(e.target) || ui.paletteOpen || ui.composer.open) return

      if (mod && key === 'z') {
        e.preventDefault()
        e.shiftKey ? redo() : undo()
      } else if (!mod && !e.altKey && key === 'c') {
        e.preventDefault()
        ui.openComposer({ projectId })
      } else if (!mod && e.key === '/') {
        e.preventDefault()
        document.getElementById('board-search')?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projectId, undo, redo])
}
