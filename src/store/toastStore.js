import { create } from 'zustand'
import { nanoid } from 'nanoid'

export const useToastStore = create((set, get) => ({
  toasts: [],
  push: (input) => {
    const id = nanoid(6)
    const t = { id, duration: 4500, ...input }
    set((s) => ({ toasts: [...s.toasts.slice(-3), t] }))
    setTimeout(() => get().dismiss(id), t.duration)
    return id
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Imperative helper usable from anywhere (event handlers, other stores). */
export const toast = (input) =>
  useToastStore.getState().push(typeof input === 'string' ? { title: input } : input)
