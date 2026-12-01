import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check } from 'lucide-react'
import { cx } from '@/lib/cx'

/**
 * Portal-based popover with viewport-aware placement, so it never gets clipped
 * by scrolling containers (drawer, table, board columns).
 */
export function Popover({ trigger, children, align = 'start', width = 232 }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const place = useCallback(() => {
    const r = triggerRef.current.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    const flipUp = below < 300 && r.top > below
    const left = align === 'end' ? r.right - width : r.left
    setPos({
      left: Math.max(8, Math.min(left, window.innerWidth - width - 8)),
      ...(flipUp ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
    })
  }, [align, width])

  const toggle = useCallback(() => {
    if (!open) place()
    setOpen((o) => !o)
  }, [open, place])
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) }
    }
    const onScroll = (e) => { if (!menuRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [open, close])

  return (
    <>
      <span ref={triggerRef} className="inline-flex">{trigger({ open, toggle })}</span>
      {open && pos &&
        createPortal(
          <div ref={menuRef} style={{ position: 'fixed', width, zIndex: 90, ...pos }} className="pop anim-rise">
            {children({ close })}
          </div>,
          document.body,
        )}
    </>
  )
}

/**
 * Single or multi select built on Popover.
 * options: [{ value, label, icon?, hint? }]
 */
export function SelectMenu({ value, options, onChange, multiple = false, trigger, align, width, title, searchable = false }) {
  const [q, setQ] = useState('')
  const selected = multiple ? value : [value]
  const shown = q ? options.filter((o) => String(o.label).toLowerCase().includes(q.toLowerCase())) : options

  return (
    <Popover trigger={trigger} align={align} width={width}>
      {({ close }) => (
        <div>
          {title && <div className="label-eyebrow px-2 pb-1 pt-1.5">{title}</div>}
          {searchable && (
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter…"
              className="mb-1 w-full border-b-[1.5px] border-hair bg-transparent px-2 py-1.5 text-sm outline-none"
            />
          )}
          <ul className="max-h-72 overflow-y-auto">
            {shown.map((o) => {
              const isOn = selected.includes(o.value)
              return (
                <li key={String(o.value)}>
                  <button
                    type="button"
                    onClick={() => {
                      if (multiple) {
                        onChange(isOn ? value.filter((v) => v !== o.value) : [...value, o.value])
                      } else {
                        onChange(o.value)
                        close()
                      }
                    }}
                    className={cx(
                      'flex w-full items-center gap-2.5 px-2 py-1.5 text-left text-sm hover:bg-sunk',
                      isOn && 'font-semibold',
                    )}
                  >
                    {multiple && (
                      <span className={cx('grid size-3.5 place-items-center border-[1.5px] border-edge', isOn && 'bg-ink text-paper')}>
                        {isOn && <Check size={10} strokeWidth={3.5} />}
                      </span>
                    )}
                    {o.icon}
                    <span className="flex-1 truncate">{o.label}</span>
                    {o.hint && <span className="font-mono text-[10px] text-muted">{o.hint}</span>}
                    {!multiple && isOn && <Check size={14} />}
                  </button>
                </li>
              )
            })}
            {!shown.length && <li className="px-2 py-2 text-sm text-muted">No matches</li>}
          </ul>
        </div>
      )}
    </Popover>
  )
}
