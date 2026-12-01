import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronDown, Copy, Lock, Trash2, X, Plus, CornerDownLeft } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { useTaskRoute } from '@/hooks/useTaskRoute'
import { userById } from '@/data/users'
import { ago, toInputDate, fromInputDate } from '@/lib/dates'
import { cx } from '@/lib/cx'
import { Avatar } from '@/components/ui/Avatar'
import { LabelChip, PriorityGlyph, StatusStamp, TypeGlyph, Kbd } from '@/components/ui/Glyphs'
import { SelectMenu } from '@/components/ui/Popover'
import { assigneeOptions, labelOptions, pointOptions, priorityOptions, statusOptions, typeOptions } from '@/components/ui/options'
import { ActivityItem } from '@/components/ActivityItem'
import { DrawerSkeleton, Spinner } from '@/components/ui/Skeleton'
import { Popover } from '@/components/ui/Popover'
import { useQuery } from '@/hooks/useQuery'
import { can, denyReason } from '@/lib/permissions'
import { Attachments } from './Attachments'
import { Section } from './Section'

export function TaskDrawer() {
  const { taskId, closeTask } = useTaskRoute()
  const task = useBoardStore((s) => (taskId ? s.tasks[taskId] : null))

  const { isLoading } = useQuery(task ? `task:${task.id}` : null, { min: 350, max: 750 })

  useEffect(() => {
    if (!task) return
    const onKey = (e) => {
      // A modal stacked above the drawer (e.g. image preview) owns Escape.
      if (e.key === 'Escape' && !document.querySelector('[data-overlay="modal"]')) closeTask()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [task, closeTask])

  if (!task) return null
  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end">
      <div className="absolute inset-0 bg-[#1c1a15]/30 anim-fade" onClick={closeTask} />
      <aside className="anim-drawer relative flex h-full w-full max-w-[620px] flex-col border-l-[1.5px] border-edge bg-paper shadow-[-6px_0_0_0_var(--edge)]">
        {isLoading ? <DrawerSkeleton /> : <TaskDetail key={task.id} task={task} onClose={closeTask} />}
      </aside>
    </div>,
    document.body,
  )
}

function TaskDetail({ task, onClose }) {
  const project = useBoardStore((s) => s.projects[task.projectId])
  const { updateTask } = useBoardStore.getState()
  const [title, setTitle] = useState(task.title)
  const [desc, setDesc] = useState(task.description)
  const titleRef = useRef(null)

  useEffect(() => setTitle(task.title), [task.title])
  useEffect(() => setDesc(task.description), [task.description])
  useEffect(() => {
    const el = titleRef.current
    if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px` }
  }, [title])

  const commitTitle = () => {
    const v = title.trim()
    if (!v) return setTitle(task.title)
    if (v !== task.title) updateTask(task.id, { title: v }, `Rename ${task.key}`)
  }
  const commitDesc = () => desc !== task.description && updateTask(task.id, { description: desc }, `Edit ${task.key}`)
  const patch = (p, label) => updateTask(task.id, p, label ?? `Edit ${task.key}`)

  const copyLink = async () => {
    await navigator.clipboard?.writeText(`${window.location.origin}/p/${project.key}?task=${task.id}`)
    toast({ title: 'Link copied', tone: 'quiet', duration: 1800 })
  }

  return (
    <>
      {/* Ticket header */}
      <div className="flex items-center gap-2 border-b-[1.5px] border-edge bg-card px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] sm:px-5 sm:py-2.5">
        <Link to={`/p/${project.key}`} className="flex items-center gap-2 font-mono text-[11px] text-muted hover:text-ink">
          <span className="size-2.5 border border-edge" style={{ backgroundColor: project.color }} />
          <span className="hidden sm:inline">{project.name}</span>
        </Link>
        <span className="hidden text-hair sm:inline">/</span>
        <SelectMenu
          title="Type" value={task.type} options={typeOptions} width={170}
          onChange={(v) => patch({ type: v })}
          trigger={({ toggle }) => (
            <button onClick={toggle} className="flex items-center gap-1.5 px-1 font-mono text-[11px] font-semibold hover:bg-sunk">
              <TypeGlyph type={task.type} size={13} /> {task.key}
            </button>
          )}
        />
        <div className="ml-auto flex items-center gap-1">
          <button onClick={copyLink} className="btn-ghost h-9 px-2.5 sm:h-8 sm:px-2" title="Copy link"><Copy size={14} /></button>
          <DeleteButton task={task} onDeleted={onClose} />
          <button onClick={onClose} className="btn-ghost h-9 px-2.5 sm:h-8 sm:px-2" title="Close (Esc)"><X size={16} /></button>
        </div>
      </div>
      <div className="perf h-2.5 bg-card" />

      <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
        <div className="px-4 pb-4 pt-3 sm:px-6">
          <textarea
            ref={titleRef}
            rows={1}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
            className="w-full resize-none overflow-hidden bg-transparent font-serif text-[26px] leading-[1.1] sm:text-[32px] outline-none placeholder:text-muted"
          />
          <div className="mt-1 font-mono text-[10.5px] text-muted">
            Created by {userById[task.reporterId]?.name ?? 'Unknown'} · {ago(task.createdAt)} · updated {ago(task.updatedAt)}
          </div>
        </div>

        <dl className="mx-4 grid grid-cols-[92px_1fr] sm:mx-6 sm:grid-cols-[120px_1fr] border-[1.5px] border-edge bg-card text-sm [&>dd]:border-b [&>dd]:border-hair [&>dt]:border-b [&>dt]:border-hair [&>dd:last-of-type]:border-0 [&>dt:last-of-type]:border-0">
          <Prop label="Status">
            <SelectMenu title="Move to" value={task.status} options={statusOptions} onChange={(v) => patch({ status: v }, `Move ${task.key}`)}
              trigger={({ toggle }) => <PropButton onClick={toggle}><StatusStamp status={task.status} /></PropButton>} />
          </Prop>
          <Prop label="Priority">
            <SelectMenu title="Priority" value={task.priority} options={priorityOptions} onChange={(v) => patch({ priority: v }, `Reprioritise ${task.key}`)}
              trigger={({ toggle }) => <PropButton onClick={toggle}><PriorityGlyph priority={task.priority} withLabel /></PropButton>} />
          </Prop>
          <Prop label="Assignee">
            <SelectMenu title="Assign to" value={task.assigneeId} options={assigneeOptions(project.memberIds)} width={260} searchable
              onChange={(v) => patch({ assigneeId: v }, `Reassign ${task.key}`)}
              trigger={({ toggle }) => (
                <PropButton onClick={toggle}>
                  <Avatar userId={task.assigneeId} size="xs" />
                  <span>{userById[task.assigneeId]?.name ?? <span className="text-muted">Unassigned</span>}</span>
                </PropButton>
              )} />
          </Prop>
          <Prop label="Due">
            <label className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-sunk">
              <CalendarDays size={14} className="text-muted" />
              <input
                type="date"
                value={toInputDate(task.dueDate)}
                onChange={(e) => patch({ dueDate: fromInputDate(e.target.value) })}
                className="bg-transparent font-mono text-xs outline-none"
              />
            </label>
          </Prop>
          <Prop label="Estimate">
            <SelectMenu title="Story points" value={task.points} options={pointOptions} width={190} onChange={(v) => patch({ points: v })}
              trigger={({ toggle }) => (
                <PropButton onClick={toggle}>
                  <span className="font-mono text-xs">{task.points != null ? `${task.points} pts` : <span className="text-muted">—</span>}</span>
                </PropButton>
              )} />
          </Prop>
          <Prop label="Labels">
            <SelectMenu title="Labels" multiple value={task.labels} options={labelOptions} width={200} onChange={(v) => patch({ labels: v })}
              trigger={({ toggle }) => (
                <PropButton onClick={toggle}>
                  {task.labels.length ? <span className="flex flex-wrap gap-1">{task.labels.map((l) => <LabelChip key={l} id={l} />)}</span> : <span className="text-muted">Add labels</span>}
                </PropButton>
              )} />
          </Prop>
        </dl>

        <Section title="Description">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            onBlur={commitDesc}
            placeholder="Add a description"
            rows={4}
            className="ruled field h-auto min-h-28 resize-y py-[6px] leading-8"
          />
        </Section>

        <Subtasks task={task} />
        <Attachments task={task} />
        <Comments task={task} />
        <TaskActivity taskId={task.id} />
      </div>
    </>
  )
}

function DeleteButton({ task, onDeleted }) {
  const me = useAuthStore((s) => s.user)
  const [deleting, setDeleting] = useState(false)

  if (!can.deleteTask(me, task)) {
    return (
      <span title={denyReason.deleteTask(task)} className="inline-flex">
        <button disabled className="btn-ghost relative h-9 px-2.5 sm:h-8 sm:px-2" aria-label="Delete (not allowed)">
          <Trash2 size={14} />
          <Lock size={9} strokeWidth={3} className="absolute bottom-1 right-1" />
        </button>
      </span>
    )
  }

  const confirm = async (close) => {
    setDeleting(true)
    try {
      await useBoardStore.getState().deleteTask(task.id)
      close()
      onDeleted()
      toast({
        title: `${task.key} deleted`,
        description: task.title,
        tone: 'danger',
        action: { label: 'Undo', onClick: () => useBoardStore.getState().undo() },
      })
    } catch (err) {
      setDeleting(false)
      toast({ title: 'Could not delete ticket', description: err.message, tone: 'danger' })
    }
  }

  return (
    <Popover
      align="end"
      width={270}
      trigger={({ toggle }) => (
        <button onClick={toggle} className="btn-ghost h-9 px-2.5 hover:text-accent sm:h-8 sm:px-2" title="Delete"><Trash2 size={14} /></button>
      )}
    >
      {({ close }) => (
        <div className="p-2">
          <div className="text-sm font-semibold">Delete {task.key}?</div>
          <p className="mt-1 text-xs text-muted">The ticket, its checklist, comments, and files will be removed. You can undo right after.</p>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={close} disabled={deleting} className="btn-ghost h-8 text-xs">Cancel</button>
            <button
              onClick={() => confirm(close)}
              disabled={deleting}
              className="btn h-8 min-w-24 bg-accent text-xs text-[#1c1a15] shadow-hard-sm"
            >
              {deleting ? <><Spinner size={12} /> Deleting…</> : 'Delete'}
            </button>
          </div>
        </div>
      )}
    </Popover>
  )
}

function Prop({ label, children }) {
  return (
    <>
      <dt className="label-eyebrow flex items-center border-r border-hair bg-paper px-3">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </>
  )
}

function PropButton({ children, onClick }) {
  return (
    <button onClick={onClick} className="group flex min-h-10 w-full items-center gap-2 px-3 py-2 text-left hover:bg-sunk">
      {children}
      <ChevronDown size={13} className="ml-auto shrink-0 text-muted opacity-0 group-hover:opacity-100 pointer-coarse:opacity-60" />
    </button>
  )
}

function Subtasks({ task }) {
  const { addSubtask, toggleSubtask, removeSubtask } = useBoardStore.getState()
  const [draft, setDraft] = useState('')
  const done = task.subtasks.filter((s) => s.done).length
  const pct = task.subtasks.length ? Math.round((done / task.subtasks.length) * 100) : 0

  return (
    <Section title="Checklist" aside={task.subtasks.length > 0 && <span className="font-mono text-[10.5px] text-muted">{done}/{task.subtasks.length} · {pct}%</span>}>
      {task.subtasks.length > 0 && (
        <div className="mb-2 h-1.5 border border-edge bg-card">
          <div className="h-full bg-moss transition-[width]" style={{ width: `${pct}%` }} />
        </div>
      )}
      <ul className="space-y-0.5">
        {task.subtasks.map((s) => (
          <li key={s.id} className="group flex items-center gap-2.5 px-1 py-1 hover:bg-card">
            <button
              onClick={() => toggleSubtask(task.id, s.id)}
              className={cx('grid size-5 shrink-0 place-items-center border-[1.5px] border-edge sm:size-4', s.done && 'bg-moss')}
              aria-label="Toggle"
            >
              {s.done && <span className="font-mono text-[10px] font-bold leading-none text-[#fbf8f2]">✓</span>}
            </button>
            <span className={cx('flex-1 text-sm', s.done && 'text-muted line-through')}>{s.title}</span>
            <button onClick={() => removeSubtask(task.id, s.id)} className="p-1 text-muted opacity-0 hover:text-accent group-hover:opacity-100 pointer-coarse:opacity-100" aria-label="Remove">
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { addSubtask(task.id, draft.trim()); setDraft('') } }}
        className="mt-1 flex items-center gap-2 px-1"
      >
        <Plus size={14} className="text-muted" />
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add an item" className="flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-muted" />
      </form>
    </Section>
  )
}

function Comments({ task }) {
  const addComment = useBoardStore((s) => s.addComment)
  const me = useAuthStore((s) => s.user)
  const [body, setBody] = useState('')
  const [posting, setPosting] = useState(false)
  const submit = async () => {
    if (!body.trim() || posting) return
    setPosting(true)
    try {
      await addComment(task.id, body.trim())
      setBody('')
    } finally {
      setPosting(false)
    }
  }

  return (
    <Section title={`Comments · ${task.comments.length}`}>
      <ol className="space-y-3">
        {task.comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <Avatar userId={c.authorId} size="md" />
            <div className="flex-1 border-[1.5px] border-edge bg-card px-3 py-2">
              <div className="mb-0.5 flex items-baseline gap-2">
                <span className="text-sm font-semibold">{userById[c.authorId]?.name}</span>
                <span className="font-mono text-[10px] text-muted">{ago(c.createdAt)}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-2">{c.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex gap-3">
        <Avatar userId={me?.id} size="md" />
        <div className="flex-1 border-[1.5px] border-edge bg-card focus-within:shadow-hard-sm">
          <textarea
            value={body}
            readOnly={posting}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit() }}
            placeholder="Write a comment"
            rows={2}
            className="block w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted"
          />
          <div className="flex items-center justify-between border-t border-dashed border-hair px-2 py-1.5">
            <span className="invisible flex items-center gap-1 text-[11px] text-muted pointer-fine:visible"><Kbd>⌘</Kbd><Kbd><CornerDownLeft size={10} /></Kbd> to send</span>
            <button onClick={submit} disabled={!body.trim() || posting} className="btn-primary h-7 min-w-24 px-2.5 text-xs">
              {posting ? <><Spinner size={12} /> Posting…</> : 'Comment'}
            </button>
          </div>
        </div>
      </div>
    </Section>
  )
}

function TaskActivity({ taskId }) {
  const activity = useBoardStore((s) => s.activity)
  const items = activity.filter((a) => a.taskId === taskId).slice(0, 12)
  if (!items.length) return <div className="h-8" />
  return (
    <Section title="Activity">
      <ol className="mb-10 border-l-[1.5px] border-dashed border-hair pl-4">
        {items.map((a) => <ActivityItem key={a.id} item={a} compact />)}
      </ol>
    </Section>
  )
}