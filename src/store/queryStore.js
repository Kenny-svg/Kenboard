import { create } from 'zustand'
import { request } from '@/lib/api'

/**
 * Minimal query cache: the first read of a key simulates a fetch, later reads are
 * served from cache (stale-while-revalidate is out of scope for the demo).
 */
export const useQueryStore = create((set, get) => ({
  entries: {},

  fetch: async (key, { min = 450, max = 1000 } = {}) => {
    const status = get().entries[key]?.status
    if (status === 'loading' || status === 'success') return
    set((s) => ({ entries: { ...s.entries, [key]: { status: 'loading' } } }))
    await request(null, { min, max })
    set((s) => ({ entries: { ...s.entries, [key]: { status: 'success', fetchedAt: Date.now() } } }))
  },

  reset: () => set({ entries: {} }),
}))
