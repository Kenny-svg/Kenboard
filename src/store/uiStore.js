import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { EMPTY_FILTERS } from '@/lib/filters'

export const useUIStore = create()(
  persist(
    immer((set) => ({
      theme: 'bone',
      toggleTheme: () => set((s) => { s.theme = s.theme === 'bone' ? 'carbon' : 'bone' }),

      navOpen: false,
      setNavOpen: (open) => set((s) => { s.navOpen = open }),

      paletteOpen: false,
      setPaletteOpen: (open) => set((s) => { s.paletteOpen = open }),

      composer: { open: false, projectId: null, status: null },
      openComposer: (preset = {}) =>
        set((s) => {
          s.composer = { open: true, projectId: preset.projectId ?? null, status: preset.status ?? null }
        }),
      closeComposer: () => set((s) => { s.composer.open = false }),

      // Filters are keyed by project id so every board remembers its own view.
      filters: {},
      setFilter: (projectId, key, value) =>
        set((s) => {
          s.filters[projectId] ??= { ...EMPTY_FILTERS }
          s.filters[projectId][key] = value
        }),
      clearFilters: (projectId) => set((s) => { delete s.filters[projectId] }),

      listSort: { key: 'priority', dir: 'desc' },
      setListSort: (key) =>
        set((s) => {
          s.listSort = s.listSort.key === key
            ? { key, dir: s.listSort.dir === 'asc' ? 'desc' : 'asc' }
            : { key, dir: 'desc' }
        }),
    })),
    {
      name: 'kenboard:ui',
      partialize: ({ theme, filters, listSort }) => ({ theme, filters, listSort }),
    },
  ),
)
