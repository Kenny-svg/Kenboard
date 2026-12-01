import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, CornerDownLeft } from 'lucide-react'
import { useUIStore } from '@/store/uiStore'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { userById } from '@/data/users'
import { fromInputDate } from '@/lib/dates'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Skeleton'
import { Avatar } from '@/components/ui/Avatar'
import { Kbd, PriorityGlyph, StatusStamp, TypeGlyph, LabelChip } from '@/components/ui/Glyphs'
import { SelectMenu } from '@/components/ui/Popover'
import { assigneeOptions, labelOptions, priorityOptions, statusOptions, typeOptions } from '@/components/ui/options'

export function TaskComposer() {
  const composer = useUIStore((s) => s.composer)
  const close = useUIStore((s) => s.closeComposer)
  return (
    <Modal open={composer.open} onClose={close} align="top" className="max-w-[640px]">
      {composer.open && <ComposerForm preset={composer} onClose={close} />}
    </Modal>
  )
}

function ComposerForm({ preset, onClose }) {
  const navigate = useNavigate()
  const projects = useBoardStore((s) => s.projects)
  const createTask = useBoardStore((s) => s.createTask)
  const me = useAuthStore((s) => s.user)
  const projectList = Object.values(projects)

  const [form, setForm] = useState(() => ({
    projectId: preset.projectId ?? projectList[0]?.id,
    status: preset.status ?? 'todo',
    title: '',
    description: '',
    priority: 'medium',
    type: 'task',
    assigneeId: me?.id ?? null,
    labels: [],
    due: '',
  }))
  const [keepOpen, setKeepOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const project = projects[form.projectId]

  const submit = async (e) => {
    e?.preventDefault()
    if (!form.title.trim() || submitting) return
    setSubmitting(true)
    const { due, ...rest } = form
    try {
      const task = await createTask({ ...rest, title: form.title.trim(), dueDate: fromInputDate(due) })
      toast({
        title: `${task.key} created`,
        description: task.title,
        action: { label: 'Open', onClick: () => navigate(`/p/${project.key}?task=${task.id}`) },
      })
      if (keepOpen) {
        setForm((f) => ({ ...f, title: '', description: '' }))
        setSubmitting(false)
      } else {
        onClose()
      }
    } catch (err) {
      toast({ title: 'Could not create ticket', description: err.message, tone: 'danger' })
      setSubmitting(false)
    }
  }

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const chip = 'inline-flex h-8 items-center gap-1.5 border-[1.5px] border-edge bg-paper px-2 text-xs font-medium hover:bg-sunk'

  return (
    <form onSubmit={submit} aria-busy={submitting}>
      <fieldset disabled={submitting} className="contents">
      <div className="flex items-center gap-2 border-b-[1.5px] border-edge px-4 py-2.5">
        <span className="label-eyebrow">New ticket ·</span>
        <SelectMenu
          title="Project" value={form.projectId} width={220}
          options={projectList.map((p) => ({ value: p.id, label: p.name, hint: p.key, icon: <span className="size-2.5 border border-edge" style={{ backgroundColor: p.color }} /> }))}
          onChange={set('projectId')}
          trigger={({ toggle }) => (
            <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold hover:underline">
              <span className="size-2.5 border border-edge" style={{ backgroundColor: project?.color }} />
              {project?.key}-{(project?.seq ?? 0) + 1}
              <ChevronDown size={12} />
            </button>
          )}
        />
      </div>

      <div className="px-5 pt-4">
        <input
          autoFocus
          value={form.title}
          onChange={(e) => set('title')(e.target.value)}
          placeholder="Ticket title"
          className="w-full bg-transparent font-serif text-[30px] leading-tight outline-none placeholder:text-muted/60"
        />
        <textarea
          value={form.description}
          onChange={(e) => set('description')(e.target.value)}
          placeholder="Description (optional)"
          rows={3}
          className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-muted"
        />
      </div>

      <div className="flex flex-wrap gap-2 px-5 pb-4">
        <SelectMenu title="Status" value={form.status} options={statusOptions} onChange={set('status')}
          trigger={({ toggle }) => <button type="button" onClick={toggle} className={chip}><StatusStamp status={form.status} compact /></button>} />
        <SelectMenu title="Priority" value={form.priority} options={priorityOptions} onChange={set('priority')}
          trigger={({ toggle }) => <button type="button" onClick={toggle} className={chip}><PriorityGlyph priority={form.priority} withLabel /></button>} />
        <SelectMenu title="Type" value={form.type} options={typeOptions} onChange={set('type')}
          trigger={({ toggle }) => <button type="button" onClick={toggle} className={chip}><TypeGlyph type={form.type} withLabel /></button>} />
        <SelectMenu title="Assign to" value={form.assigneeId} options={assigneeOptions(project?.memberIds)} onChange={set('assigneeId')} width={250}
          trigger={({ toggle }) => (
            <button type="button" onClick={toggle} className={chip}>
              <Avatar userId={form.assigneeId} size="xs" />
              {userById[form.assigneeId]?.name.split(' ')[0] ?? 'Unassigned'}
            </button>
          )} />
        <SelectMenu title="Labels" multiple value={form.labels} options={labelOptions} onChange={set('labels')} width={200}
          trigger={({ toggle }) => (
            <button type="button" onClick={toggle} className={chip}>
              {form.labels.length ? form.labels.map((l) => <LabelChip key={l} id={l} />) : 'Labels'}
            </button>
          )} />
        <label className={chip}>
          <CalendarDays size={13} />
          <input type="date" value={form.due} onChange={(e) => set('due')(e.target.value)} className="bg-transparent font-mono text-[11px] outline-none" />
        </label>
      </div>

      <div className="flex items-center gap-3 border-t-[1.5px] border-edge bg-paper px-4 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={keepOpen} onChange={(e) => setKeepOpen(e.target.checked)} className="accent-[var(--accent)]" />
          Create another
        </label>
        <span className="ml-auto hidden items-center gap-1 text-[11px] text-muted pointer-fine:flex"><Kbd>⌘</Kbd><Kbd><CornerDownLeft size={10} /></Kbd></span>
        <button type="button" onClick={onClose} className="btn-ghost h-8">Cancel</button>
        <button type="submit" disabled={!form.title.trim() || submitting} className="btn-primary h-8 min-w-32">
          {submitting ? <><Spinner size={13} /> Creating…</> : 'Create ticket'}
        </button>
      </div>
      </fieldset>
    </form>
  )
}
