import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '@/lib/cx'

/** Centered dialog on desktop, bottom sheet on small screens. */
export function Modal({ open, onClose, children, className, align = 'center' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div
      data-overlay="modal"
      className={cx(
        'anim-fade fixed inset-0 z-[70] flex items-end justify-center bg-[#1c1a15]/45 sm:px-4',
        align === 'top' ? 'sm:items-start sm:pt-[12vh]' : 'sm:items-center',
      )}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={cx(
          'w-full overflow-y-auto border-edge bg-card',
          'max-h-[92dvh] border-t-[1.5px] pb-[env(safe-area-inset-bottom)] [animation:sheet-up_.24s_cubic-bezier(.2,.8,.2,1)]',
          'sm:max-h-[85vh] sm:border-[1.5px] sm:pb-0 sm:shadow-hard-lg sm:[animation:rise_.25s_cubic-bezier(.2,.8,.2,1)_both]',
          className,
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 bg-hair sm:hidden" aria-hidden />
        {children}
      </div>
    </div>,
    document.body,
  )
}
