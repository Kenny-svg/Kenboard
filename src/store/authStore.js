import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as api from '@/lib/api'
import { useQueryStore } from './queryStore'

export const useAuthStore = create()(
  persist(
    (set) => ({
      user: null,
      token: null,
      status: 'idle', // idle | loading | error
      error: null,

      login: async (email, password) => {
        set({ status: 'loading', error: null })
        try {
          const { user, token } = await api.login(email, password)
          set({ user, token, status: 'idle' })
          return true
        } catch (err) {
          set({ status: 'error', error: err.message })
          return false
        }
      },

      logout: () => {
        useQueryStore.getState().reset()
        set({ user: null, token: null, status: 'idle', error: null })
      },
      clearError: () => set({ error: null, status: 'idle' }),
    }),
    {
      name: 'kenboard:auth',
      partialize: ({ user, token }) => ({ user, token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token && !api.isTokenValid(state.token)) state.logout()
      },
    },
  ),
)

export const currentUser = () => useAuthStore.getState().user
export const currentUserId = () => currentUser()?.id ?? 'system'
