import { useState } from 'react'
import { nanoid } from 'nanoid'
import { AlertTriangle, Download, Lock, Paperclip, Trash2, UploadCloud, X } from 'lucide-react'
import { useBoardStore } from '@/store/boardStore'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import { userById } from '@/data/users'
import { MAX_ATTACHMENT_BYTES, uploadFile } from '@/lib/api'
import { can, denyReason } from '@/lib/permissions'
import { fileExtension, formatBytes } from '@/lib/format'
import { ago } from '@/lib/dates'
import { cx } from '@/lib/cx'
import { Modal } from '@/components/ui/Modal'
import { Spinner } from '@/components/ui/Skeleton'
import { Section } from './Section'

const isImage = (a) => a.type?.startsWith('image/') && a.url

export function Attachments({ task }) {
  const me = useAuthStore((s) => s.user)
  const addAttachment = useBoardStore((s) => s.addAttachment)
  const [uploads, setUploads] = useState([])
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const allowed = can.attachFile(me, task)
  const files = task.attachments ?? []

  const patchUpload = (id, patch) => setUploads((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)))
  const dropUpload = (id) => setUploads((list) => list.filter((u) => u.id !== id))

  const start = (fileList) => {
    if (!allowed) return
    for (const file of fileList) {
      const id = nanoid(6)
      setUploads((list) => [...list, { id, name: file.name, size: file.size, progress: 0, error: null }])
      uploadFile(file, (progress) => patchUpload(id, { progress }))
        .then(({ url }) => {
          addAttachment(task.id, { name: file.name, size: file.size, type: file.type || 'application/octet-stream', url })
          dropUpload(id)
        })
        .catch((err) => patchUpload(id, { error: err.message }))
    }
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files?.length) start(e.dataTransfer.files)
  }

  return (
    <Section
      title={`Attachments · ${files.length}`}
      aside={!allowed && (
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted"><Lock size={10} /> View only</span>
      )}
    >
      {allowed ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cx(
            'mb-3 flex cursor-pointer items-center gap-3 border-[1.5px] border-dashed px-4 py-3 transition-colors',
            dragging ? 'border-accent bg-accent/10' : 'border-edge bg-card hover:bg-sunk',
          )}
        >
          <UploadCloud size={18} className={dragging ? 'text-accent' : 'text-muted'} />
          <span className="flex-1 text-sm">
            <span className="font-semibold underline decoration-2 underline-offset-2">Choose files</span> or drop them here
          </span>
          <span className="font-mono text-[10px] text-muted">max {formatBytes(MAX_ATTACHMENT_BYTES)} each</span>
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(e) => { start(e.target.files); e.target.value = '' }}
          />
        </label>
      ) : (
        <p className="mb-3 flex items-center gap-2 border-[1.5px] border-dashed border-hair px-3 py-2.5 text-xs text-muted">
          <Lock size={12} /> {denyReason.attachFile(task)}
        </p>
      )}

      {uploads.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {uploads.map((u) => (
            <li key={u.id} className={cx('border-[1.5px] bg-card px-3 py-2', u.error ? 'border-accent' : 'border-edge')}>
              <div className="flex items-center gap-2 text-xs">
                {u.error ? <AlertTriangle size={13} className="text-accent" /> : <Spinner size={13} />}
                <span className="flex-1 truncate font-medium">{u.name}</span>
                <span className="font-mono text-[10px] text-muted">
                  {u.error ? u.error : `${Math.round(u.progress * 100)}% · ${formatBytes(u.size)}`}
                </span>
                {u.error && (
                  <button onClick={() => dropUpload(u.id)} className="text-muted hover:text-ink" aria-label="Dismiss"><X size={13} /></button>
                )}
              </div>
              {!u.error && (
                <div className="mt-1.5 h-1.5 border border-edge bg-paper">
                  <div className="progress-stripes h-full bg-indigo transition-[width] duration-100" style={{ width: `${u.progress * 100}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {files.map((f) => <FileTile key={f.id} file={f} taskId={task.id} onPreview={setPreview} />)}
        </ul>
      ) : (
        !uploads.length && <p className="flex items-center gap-2 text-xs text-muted"><Paperclip size={12} /> No files attached.</p>
      )}

      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} className="max-w-3xl">
        {preview && (
          <figure>
            <img src={preview.url} alt={preview.name} className="max-h-[75vh] w-full bg-sunk object-contain" />
            <figcaption className="flex items-center gap-3 border-t-[1.5px] border-edge px-4 py-2.5 text-sm">
              <span className="flex-1 truncate font-medium">{preview.name}</span>
              <span className="font-mono text-[11px] text-muted">{formatBytes(preview.size)}</span>
              <a href={preview.url} download={preview.name} className="btn-outline h-8 text-xs"><Download size={13} /> Download</a>
              <button onClick={() => setPreview(null)} className="btn-ghost h-8 px-2" aria-label="Close"><X size={15} /></button>
            </figcaption>
          </figure>
        )}
      </Modal>
    </Section>
  )
}

function FileTile({ file, taskId, onPreview }) {
  const me = useAuthStore((s) => s.user)
  const [removing, setRemoving] = useState(false)
  const canRemove = can.removeAttachment(me, file)
  const uploader = userById[file.uploadedBy]

  const remove = async () => {
    setRemoving(true)
    try {
      await useBoardStore.getState().removeAttachment(taskId, file.id)
    } catch (err) {
      setRemoving(false)
      toast({ title: 'Could not remove file', description: err.message, tone: 'danger' })
    }
  }

  return (
    <li className={cx('group relative border-[1.5px] border-edge bg-card transition-opacity', removing && 'opacity-50')}>
      {isImage(file) ? (
        <button onClick={() => onPreview(file)} className="block w-full border-b-[1.5px] border-edge">
          <img src={file.url} alt={file.name} className="h-24 w-full object-cover" />
        </button>
      ) : (
        <div className="grid h-24 place-items-center border-b-[1.5px] border-edge bg-paper">
          <span className="border-[1.5px] border-edge bg-card px-2 py-1 font-mono text-xs font-bold uppercase tracking-wider">
            {fileExtension(file.name)}
          </span>
        </div>
      )}
      <div className="px-2 py-1.5">
        <div className="truncate text-xs font-semibold" title={file.name}>{file.name}</div>
        <div className="truncate font-mono text-[10px] text-muted">
          {formatBytes(file.size)} · {uploader?.name.split(' ')[0]} · {ago(file.uploadedAt)}
        </div>
      </div>

      <div className="absolute right-1 top-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100">
        {file.url && (
          <a href={file.url} download={file.name} className="grid size-7 place-items-center border-[1.5px] border-edge bg-card hover:bg-sunk" title="Download">
            <Download size={13} />
          </a>
        )}
        {canRemove && (
          <button onClick={remove} disabled={removing} className="grid size-7 place-items-center border-[1.5px] border-edge bg-card hover:text-accent" title="Remove">
            {removing ? <Spinner size={12} /> : <Trash2 size={13} />}
          </button>
        )}
      </div>
    </li>
  )
}
