import { useMemo } from 'react'
import { useBoardStore } from '@/store/boardStore'
import { useUIStore } from '@/store/uiStore'
import { EMPTY_FILTERS, matchesFilters } from '@/lib/filters'
import { STATUS_IDS } from '@/lib/constants'

export function useProjectFilters(projectId) {
  return useUIStore((s) => s.filters[projectId]) ?? EMPTY_FILTERS
}

/**
 * Derives `{ [status]: Task[] }` for a project. Subscribes to the raw normalised
 * slices and memoises the join, so components only re-render on real changes.
 */
export function useFilteredColumns(projectId) {
  const tasks = useBoardStore((s) => s.tasks)
  const order = useBoardStore((s) => s.order[projectId])
  const filters = useProjectFilters(projectId)

  return useMemo(() => {
    const columns = {}
    let visible = 0
    let total = 0
    for (const status of STATUS_IDS) {
      const ids = order?.[status] ?? []
      total += ids.length
      columns[status] = ids.map((id) => tasks[id]).filter((t) => t && matchesFilters(t, filters))
      visible += columns[status].length
    }
    return { columns, visible, total }
  }, [tasks, order, filters])
}
