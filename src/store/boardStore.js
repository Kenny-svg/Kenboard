import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import { arrayMove } from '@dnd-kit/sortable'
import { buildSeed, emptyColumns } from '@/data/seed'
import { request } from '@/lib/api'
import { assertCan } from '@/lib/permissions'
import { currentUser, currentUserId } from './authStore'
import { saveInBackground } from './syncStore'

const HISTORY_LIMIT = 50
const ACTIVITY_LIMIT = 250
const nowIso = () => new Date().toISOString()

// Undo/redo only rewinds ticket fields and ordering; collaborative data stays as it is now.
const KEEP_ON_RESTORE = ['comments', 'subtasks', 'attachments']
const restoreTasks = (snapshot, current) => {
  const next = {}
  for (const [id, t] of Object.entries(snapshot)) {
    const live = current[id]
    next[id] = live ? { ...t, ...Object.fromEntries(KEEP_ON_RESTORE.map((k) => [k, live[k]])) } : t
  }
  return next
}

// Snapshot taken when a drag starts; committed to history only if the drag changed something.
let dragSnapshot = null

export const useBoardStore = create()(
  persist(
    immer((set, get) => {
      const log = (s, entry) => {
        s.activity.unshift({ id: nanoid(8), at: nowIso(), actorId: currentUserId(), ...entry })
        if (s.activity.length > ACTIVITY_LIMIT) s.activity.splice(ACTIVITY_LIMIT)
      }

      const pushHistory = (snapshot) =>
        set((s) => {
          s.past.push(snapshot)
          if (s.past.length > HISTORY_LIMIT) s.past.shift()
          s.future = []
        })

      const checkpoint = (label) => {
        const { tasks, order } = get()
        pushHistory({ tasks, order, label })
      }

      const detach = (s, task) => {
        const col = s.order[task.projectId][task.status]
        const i = col.indexOf(task.id)
        if (i > -1) col.splice(i, 1)
      }

      return {
        ...buildSeed(),
        past: [],
        future: [],

        /* ── Tasks ──────────────────────────────────────── */
        createTask: async (input) => {
          await request(null, { min: 550, max: 1100 })
          const project = get().projects[input.projectId]
          if (!project) throw new Error('Project not found.')
          checkpoint('Create task')
          const seq = project.seq + 1
          const id = nanoid(10)
          const task = {
            id,
            key: `${project.key}-${seq}`,
            title: 'Untitled task',
            description: '',
            status: 'todo',
            priority: 'medium',
            type: 'task',
            assigneeId: null,
            reporterId: currentUserId(),
            labels: [],
            dueDate: null,
            points: null,
            subtasks: [],
            comments: [],
            attachments: [],
            createdAt: nowIso(),
            updatedAt: nowIso(),
            completedAt: null,
            ...input,
          }
          if (task.status === 'done') task.completedAt = nowIso()
          set((s) => {
            s.projects[project.id].seq = seq
            s.tasks[id] = task
            s.order[project.id][task.status].unshift(id)
            log(s, { kind: 'created', taskId: id, taskKey: task.key, projectId: project.id })
          })
          return task
        },

        updateTask: (id, patch, label = 'Edit task') => {
          if (!get().tasks[id]) return
          checkpoint(label)
          set((s) => {
            const t = s.tasks[id]
            const base = { taskId: id, taskKey: t.key, projectId: t.projectId }
            if (patch.status && patch.status !== t.status) {
              detach(s, t)
              s.order[t.projectId][patch.status].unshift(id)
              t.completedAt = patch.status === 'done' ? nowIso() : null
              log(s, { ...base, kind: 'status', from: t.status, to: patch.status })
            }
            if ('assigneeId' in patch && patch.assigneeId !== t.assigneeId) {
              log(s, { ...base, kind: 'assigned', to: patch.assigneeId })
            }
            if (patch.priority && patch.priority !== t.priority) {
              log(s, { ...base, kind: 'priority', from: t.priority, to: patch.priority })
            }
            Object.assign(t, patch, { updatedAt: nowIso() })
          })
          saveInBackground()
        },

        deleteTask: async (id) => {
          const task = get().tasks[id]
          if (!task) return
          assertCan('deleteTask', currentUser(), task)
          await request(null, { min: 500, max: 950 })
          if (!get().tasks[id]) return
          checkpoint(`Delete ${task.key}`)
          set((s) => {
            detach(s, s.tasks[id])
            delete s.tasks[id]
            log(s, { kind: 'deleted', taskId: id, taskKey: task.key, projectId: task.projectId, title: task.title })
          })
        },

        /* ── Drag & drop (history is batched per gesture) ─ */
        beginDrag: () => {
          const { tasks, order } = get()
          dragSnapshot = { tasks, order }
        },

        moveTask: (id, toStatus, beforeId = null) =>
          set((s) => {
            const t = s.tasks[id]
            if (!t) return
            detach(s, t)
            const target = s.order[t.projectId][toStatus]
            const idx = beforeId ? target.indexOf(beforeId) : -1
            target.splice(idx < 0 ? target.length : idx, 0, id)
            if (t.status !== toStatus) {
              t.status = toStatus
              t.completedAt = toStatus === 'done' ? nowIso() : null
              t.updatedAt = nowIso()
            }
          }),

        reorderTask: (projectId, status, activeId, overId) =>
          set((s) => {
            const col = s.order[projectId][status]
            const from = col.indexOf(activeId)
            const to = col.indexOf(overId)
            if (from < 0 || to < 0 || from === to) return
            s.order[projectId][status] = arrayMove(col, from, to)
          }),

        endDrag: (id, fromStatus) => {
          const snap = dragSnapshot
          dragSnapshot = null
          if (!snap) return
          const { tasks, order } = get()
          if (snap.order === order && snap.tasks === tasks) return
          const t = tasks[id]
          pushHistory({ ...snap, label: `Move ${t.key}` })
          saveInBackground()
          if (t.status !== fromStatus) {
            set((s) => log(s, { kind: 'status', taskId: id, taskKey: t.key, projectId: t.projectId, from: fromStatus, to: t.status }))
          }
        },

        cancelDrag: () => {
          if (dragSnapshot) set({ tasks: dragSnapshot.tasks, order: dragSnapshot.order })
          dragSnapshot = null
        },

        /* ── Subtasks, comments, attachments (not part of undo history) ─ */
        addSubtask: (taskId, title) => {
          set((s) => {
            s.tasks[taskId]?.subtasks.push({ id: nanoid(8), title, done: false })
          })
          saveInBackground()
        },
        toggleSubtask: (taskId, subId) => {
          set((s) => {
            const sub = s.tasks[taskId]?.subtasks.find((x) => x.id === subId)
            if (sub) sub.done = !sub.done
          })
          saveInBackground()
        },
        removeSubtask: (taskId, subId) => {
          set((s) => {
            const t = s.tasks[taskId]
            if (t) t.subtasks = t.subtasks.filter((x) => x.id !== subId)
          })
          saveInBackground()
        },
        addComment: async (taskId, body) => {
          await request(null, { min: 350, max: 800 })
          set((s) => {
            const t = s.tasks[taskId]
            if (!t) return
            t.comments.push({ id: nanoid(8), authorId: currentUserId(), body, createdAt: nowIso() })
            log(s, { kind: 'comment', taskId, taskKey: t.key, projectId: t.projectId })
          })
        },

        /** Called once the upload has finished; the file is already "on the server". */
        addAttachment: (taskId, file) => {
          const task = get().tasks[taskId]
          if (!task) throw new Error('Ticket no longer exists.')
          assertCan('attachFile', currentUser(), task)
          set((s) => {
            const t = s.tasks[taskId]
            t.attachments ??= []
            t.attachments.push({ id: nanoid(8), uploadedBy: currentUserId(), uploadedAt: nowIso(), ...file })
            log(s, { kind: 'attached', taskId, taskKey: t.key, projectId: t.projectId, title: file.name })
          })
        },
        removeAttachment: async (taskId, attachmentId) => {
          const att = get().tasks[taskId]?.attachments?.find((a) => a.id === attachmentId)
          if (!att) return
          assertCan('removeAttachment', currentUser(), att)
          await request(null, { min: 350, max: 750 })
          set((s) => {
            const t = s.tasks[taskId]
            if (t) t.attachments = t.attachments.filter((a) => a.id !== attachmentId)
          })
        },

        /* ── Projects ───────────────────────────────────── */
        createProject: async ({ name, key, color, description = '' }) => {
          await request(null, { min: 500, max: 900 })
          const id = nanoid(8)
          set((s) => {
            s.projects[id] = { id, key, name, color, description, memberIds: ['u1', 'u2', 'u3', 'u4', 'u5'], seq: 0 }
            s.order[id] = emptyColumns()
          })
          return get().projects[id]
        },

        /* ── History ────────────────────────────────────── */
        undo: () => {
          const { past, tasks, order } = get()
          const prev = past[past.length - 1]
          if (!prev) return null
          set((s) => {
            s.past.pop()
            s.future.push({ tasks, order, label: prev.label })
            s.tasks = restoreTasks(prev.tasks, tasks)
            s.order = prev.order
          })
          saveInBackground()
          return prev.label
        },
        redo: () => {
          const { future, tasks, order } = get()
          const next = future[future.length - 1]
          if (!next) return null
          set((s) => {
            s.future.pop()
            s.past.push({ tasks, order, label: next.label })
            s.tasks = restoreTasks(next.tasks, tasks)
            s.order = next.order
          })
          saveInBackground()
          return next.label
        },

        resetDemo: () => set(() => ({ ...buildSeed(), past: [], future: [] })),
      }
    }),
    {
      name: 'kenboard:board',
      version: 2,
      partialize: ({ projects, tasks, order, activity }) => ({ projects, tasks, order, activity }),
      migrate: (state, version) => {
        if (version < 2) {
          for (const t of Object.values(state.tasks ?? {})) t.attachments ??= []
        }
        return state
      },
    },
  ),
)

/* ── Selectors ─────────────────────────────────────────── */
export const selectProjectByKey = (key) => (s) =>
  Object.values(s.projects).find((p) => p.key === key?.toUpperCase())
export const selectCanUndo = (s) => s.past.length > 0
export const selectCanRedo = (s) => s.future.length > 0
