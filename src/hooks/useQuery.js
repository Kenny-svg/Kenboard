import { useEffect } from 'react'
import { useQueryStore } from '@/store/queryStore'

/** Pass `null` as the key to skip the query. */
export function useQuery(key, options) {
  const status = useQueryStore((s) => (key ? s.entries[key]?.status ?? 'idle' : 'success'))

  useEffect(() => {
    if (key) useQueryStore.getState().fetch(key, options)
  }, [key]) // options are static per call site

  return { status, isLoading: status !== 'success' }
}
