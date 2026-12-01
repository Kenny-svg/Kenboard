import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** The open task lives in the URL (`?task=<id>`), so details are linkable and survive reloads. */
export function useTaskRoute() {
  const [params, setParams] = useSearchParams()
  const taskId = params.get('task')

  const openTask = useCallback(
    (id) => setParams((p) => { const n = new URLSearchParams(p); n.set('task', id); return n }),
    [setParams],
  )
  const closeTask = useCallback(
    () => setParams((p) => { const n = new URLSearchParams(p); n.delete('task'); return n }),
    [setParams],
  )
  return { taskId, openTask, closeTask }
}
