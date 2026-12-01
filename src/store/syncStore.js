import { create } from 'zustand'
import { request } from '@/lib/api'

/** Tracks in-flight background saves for optimistic updates. */
export const useSyncStore = create(() => ({ pending: 0, lastSavedAt: null }))

export function track(promise) {
  useSyncStore.setState((s) => ({ pending: s.pending + 1 }))
  return promise.finally(() =>
    useSyncStore.setState((s) => ({ pending: Math.max(0, s.pending - 1), lastSavedAt: Date.now() })),
  )
}

/** Fire-and-forget save after an optimistic local change. */
export const saveInBackground = () => track(request(null, { min: 300, max: 900 }))
