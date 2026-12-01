import { useCallback } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { toast } from '@/store/toastStore'

export function useHistoryActions() {
  const undo = useCallback(() => {
    const label = useBoardStore.getState().undo()
    toast(label ? { title: `Undid · ${label}`, tone: 'quiet', duration: 2200 } : { title: 'Nothing to undo', tone: 'quiet', duration: 1600 })
  }, [])
  const redo = useCallback(() => {
    const label = useBoardStore.getState().redo()
    toast(label ? { title: `Redid · ${label}`, tone: 'quiet', duration: 2200 } : { title: 'Nothing to redo', tone: 'quiet', duration: 1600 })
  }, [])
  return { undo, redo }
}

export const isTypingTarget = (el) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
