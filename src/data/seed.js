import { addDays, startOfToday, subHours } from 'date-fns'
import { STATUS_IDS } from '@/lib/constants'

const DEFAULT_COPY = {
  bug: 'Reported by support. Reproduce the issue, add a regression test, and link the fix.',
  story: 'Define scope and edge cases, then release behind a feature flag.',
  task: 'Complete the work and record any findings in the comments.',
  spike: 'Two-day investigation. Deliverable: a written summary with a recommendation.',
}

// [title, status, priority, type, assignee, labels, dueInDays, points, description?]
const RAW = {
  KEN: [
    ['Drag-and-drop drops card in the wrong slot', 'in_progress', 'urgent', 'bug', 'u3', ['frontend'], -1, 3,
      'When dragging into a column that has an active filter, the card lands one slot below the pointer. Likely an index mismatch between the visible and full order arrays.'],
    ['Design empty states for board columns', 'review', 'medium', 'story', 'u2', ['design'], 2, 2],
    ['Command palette: search across every task', 'in_progress', 'high', 'story', 'u1', ['frontend', 'perf'], 4, 5,
      '⌘K should jump to any project or task by key or title. Keep it under 16ms per keystroke with 5k tasks.'],
    ['Keyboard shortcut cheat sheet', 'todo', 'low', 'task', 'u3', ['frontend', 'a11y'], 9, 2],
    ['Audit colour contrast for the Carbon theme', 'todo', 'high', 'task', 'u2', ['a11y', 'design'], 3, 3],
    ['Persist board filters per project', 'backlog', 'medium', 'story', 'u1', ['frontend'], null, 3],
    ['Virtualise list view for 5k+ rows', 'backlog', 'medium', 'spike', 'u3', ['perf', 'research'], null, 8],
    ['Onboarding checklist for new workspaces', 'todo', 'medium', 'story', 'u4', ['design', 'frontend'], 12, 5],
    ['Undo / redo for task moves', 'done', 'high', 'story', 'u1', ['frontend'], -3, 5,
      'Snapshot-based history in the board store. Snapshots share structure thanks to immer, so they are cheap.'],
    ['Avatar stack overflows on narrow screens', 'done', 'low', 'bug', 'u3', ['frontend'], -6, 1],
    ['ADR: normalised task store shape', 'done', 'medium', 'task', 'u1', ['docs'], -8, 2],
    ['Inline editing for task titles', 'review', 'medium', 'story', 'u3', ['frontend'], 1, 3],
    ['Bulk-select tasks in list view', 'backlog', 'low', 'story', null, ['frontend'], null, 5],
    ['Notification preferences screen', 'todo', 'medium', 'story', 'u2', ['design'], 15, 3],
  ],
  MOB: [
    ['Offline queue for task updates', 'in_progress', 'high', 'story', 'u5', ['backend', 'perf'], 5, 8,
      'Queue mutations in IndexedDB while offline and replay them in order once we reconnect. Conflicts resolve last-write-wins for now.'],
    ['Push notifications for @mentions', 'todo', 'high', 'story', 'u5', ['backend'], 10, 5],
    ['Biometric unlock on iOS', 'review', 'medium', 'story', 'u3', ['frontend'], 2, 3],
    ['Crash on Android 12 when opening attachments', 'in_progress', 'urgent', 'bug', 'u5', ['backend'], 0, 3],
    ['App icon and splash refresh', 'done', 'low', 'task', 'u2', ['design'], -4, 2],
    ['Swipe gestures on task rows', 'todo', 'medium', 'story', 'u3', ['frontend', 'a11y'], 8, 3],
    ['Research: React Native New Architecture', 'backlog', 'medium', 'spike', 'u1', ['research'], null, 5],
    ['Dark mode parity with web', 'backlog', 'low', 'story', 'u2', ['design'], null, 3],
    ['Deep links into task detail', 'done', 'medium', 'story', 'u3', ['frontend'], -2, 2],
    ['Cut cold start below 1.5s', 'todo', 'high', 'task', 'u5', ['perf'], 6, 8],
  ],
  OPS: [
    ['Rotate staging database credentials', 'todo', 'urgent', 'task', 'u5', ['infra'], 1, 1],
    ['Migrate CI to ephemeral runners', 'in_progress', 'high', 'story', 'u5', ['infra', 'perf'], 7, 8],
    ['Error budget dashboard', 'review', 'medium', 'task', 'u4', ['infra', 'docs'], 3, 3],
    ['Postmortem: 12 Nov API latency spike', 'done', 'high', 'task', 'u4', ['docs'], -5, 2,
      'Timeline, contributing factors, and three follow-ups. Root cause: an N+1 query behind the activity feed.'],
    ['Terraform module for preview environments', 'backlog', 'medium', 'story', 'u5', ['infra'], null, 5],
    ['On-call runbook for queue backlog', 'todo', 'medium', 'task', 'u4', ['docs'], 11, 2],
    ['Evaluate OpenTelemetry collector', 'backlog', 'low', 'spike', 'u1', ['research', 'infra'], null, 3],
    ['Log retention policy: 30 days', 'done', 'low', 'task', 'u5', ['infra'], -9, 1],
  ],
}

const SUBTASKS = {
  'KEN-1': [['Reproduce with filters on', true], ['Write a failing test', true], ['Map visible → full index', false]],
  'KEN-3': [['Index tasks by key + title', true], ['Arrow-key navigation', true], ['Recent items section', false], ['Benchmark with 5k tasks', false]],
  'KEN-8': [['Draft checklist copy', false], ['Illustrations', false]],
  'MOB-1': [['Mutation queue schema', true], ['Replay on reconnect', false], ['Conflict toast', false]],
  'OPS-2': [['Spike on runner images', true], ['Cache warmup', true], ['Cut over main branch', false]],
}

const COMMENTS = {
  'KEN-1': [['u4', 'This is hitting the demo board too — can we get it in before Friday?', 20], ['u3', 'On it. The fix is to look up the drop index in the unfiltered array.', 6]],
  'KEN-3': [['u2', 'Love it. Can recent items show up before I type anything?', 30]],
  'MOB-4': [['u5', 'Stack trace points at the file provider URI. Looks like a permissions regression.', 3]],
  'OPS-3': [['u1', 'Let’s add a weekly burn-rate chart next to the SLO gauge.', 12]],
}

const textFile = (body) => `data:text/plain;base64,${btoa(body)}`

// [name, mime, uploadedBy (must be the assignee), contents, hoursAgo]
const ATTACHMENTS = {
  'KEN-1': [['repro-steps.md', 'text/markdown', 'u3',
    '# Repro\n1. Filter the board by label "frontend"\n2. Drag KEN-4 into In progress\n3. Card lands one slot below the pointer\n', 9]],
  'MOB-4': [['android12-crash.log', 'text/plain', 'u5',
    'FATAL EXCEPTION: main\njava.lang.SecurityException: Permission Denial: opening provider\n  at android.os.Parcel.createException(Parcel.java:2071)\n  at android.content.ContentResolver.openInputStream(ContentResolver.java:1210)\n', 4]],
  'OPS-4': [['postmortem-12-nov.md', 'text/markdown', 'u4',
    '# Postmortem: API latency spike (12 Nov)\n\nImpact: p95 latency 4.2s for 38 minutes.\nRoot cause: N+1 query in the activity feed endpoint.\n\n## Follow-ups\n- Add query count assertion to CI\n- Cache project memberships\n- Alert on p95 > 1.5s\n', 110]],
}

const emptyColumns = () => Object.fromEntries(STATUS_IDS.map((s) => [s, []]))

export function buildSeed() {
  const today = startOfToday()
  const now = new Date()
  const projects = {
    p1: { id: 'p1', key: 'KEN', name: 'KenBoard Web', color: '#E0522C', description: 'The web client: board, list, and everything in between.', memberIds: ['u1', 'u2', 'u3', 'u4'], seq: 0 },
    p2: { id: 'p2', key: 'MOB', name: 'Mobile App', color: '#2E4B7C', description: 'iOS and Android in React Native. Offline-first.', memberIds: ['u1', 'u2', 'u3', 'u5'], seq: 0 },
    p3: { id: 'p3', key: 'OPS', name: 'Platform Ops', color: '#4E6B48', description: 'CI, infra, observability, on-call.', memberIds: ['u1', 'u4', 'u5'], seq: 0 },
  }
  const byKey = { KEN: 'p1', MOB: 'p2', OPS: 'p3' }
  const tasks = {}
  const order = {}
  const activity = []

  for (const [pkey, rows] of Object.entries(RAW)) {
    const pid = byKey[pkey]
    order[pid] = emptyColumns()
    rows.forEach((row, i) => {
      const [title, status, priority, type, assigneeId, labels, due, points, description] = row
      const seq = i + 1
      const key = `${pkey}-${seq}`
      const id = `t_${pkey.toLowerCase()}_${seq}`
      const createdAt = subHours(now, 24 * (14 - (i % 10)) + i * 3).toISOString()
      const completedAt = status === 'done' ? subHours(now, 6 + i * 9).toISOString() : null
      tasks[id] = {
        id, key, projectId: pid, title, status, priority, type, assigneeId, labels, points,
        description: description ?? DEFAULT_COPY[type],
        reporterId: ['u4', 'u1', 'u2'][i % 3],
        dueDate: due === null ? null : addDays(today, due).toISOString(),
        subtasks: (SUBTASKS[key] ?? []).map(([t, done], j) => ({ id: `${id}_s${j}`, title: t, done })),
        comments: (COMMENTS[key] ?? []).map(([authorId, body, hrs], j) => ({
          id: `${id}_c${j}`, authorId, body, createdAt: subHours(now, hrs).toISOString(),
        })),
        attachments: (ATTACHMENTS[key] ?? []).map(([name, type, uploadedBy, body, hrs], j) => ({
          id: `${id}_f${j}`, name, type, uploadedBy, size: body.length, url: textFile(body),
          uploadedAt: subHours(now, hrs).toISOString(),
        })),
        createdAt, updatedAt: completedAt ?? createdAt, completedAt,
      }
      order[pid][status].push(id)
      projects[pid].seq = seq
      activity.push({ id: `a_${id}_c`, at: createdAt, actorId: tasks[id].reporterId, taskId: id, taskKey: key, projectId: pid, kind: 'created' })
      if (completedAt) {
        activity.push({ id: `a_${id}_d`, at: completedAt, actorId: assigneeId ?? 'u1', taskId: id, taskKey: key, projectId: pid, kind: 'status', from: 'review', to: 'done' })
      }
      for (const c of tasks[id].comments) {
        activity.push({ id: `a_${c.id}`, at: c.createdAt, actorId: c.authorId, taskId: id, taskKey: key, projectId: pid, kind: 'comment' })
      }
    })
  }

  activity.sort((a, b) => (a.at < b.at ? 1 : -1))
  return { projects, tasks, order, activity }
}

export { emptyColumns }
