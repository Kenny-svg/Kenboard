import { X } from 'lucide-react'
import { useToastStore } from '@/store/toastStore'
import { cx } from '@/lib/cx'

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  return (
    <div className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-[95] flex w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-col items-center gap-2 sm:w-auto md:bottom-5">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cx(
            'anim-rise pointer-events-auto flex w-full items-center gap-3 border-[1.5px] border-edge px-3.5 py-2.5 text-sm shadow-hard sm:w-auto sm:min-w-72 sm:max-w-md',
            t.tone === 'quiet' ? 'bg-card text-ink' : 'bg-ink text-paper',
          )}
        >
          <span className={cx('size-2 shrink-0 rotate-45', t.tone === 'danger' ? 'bg-accent' : t.tone === 'quiet' ? 'bg-muted' : 'bg-butter')} />
          <div className="flex-1">
            <div className="font-medium">{t.title}</div>
            {t.description && <div className="text-xs opacity-70">{t.description}</div>}
          </div>
          {t.action && (
            <button
              onClick={() => { t.action.onClick(); dismiss(t.id) }}
              className="font-mono text-[11px] font-semibold uppercase tracking-wider underline decoration-2 underline-offset-4 hover:text-accent"
            >
              {t.action.label}
            </button>
          )}
          <button onClick={() => dismiss(t.id)} className="opacity-50 hover:opacity-100" aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
