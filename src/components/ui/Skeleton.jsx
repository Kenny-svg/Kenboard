import { Loader2 } from 'lucide-react'
import { STATUSES } from '@/lib/constants'
import { cx } from '@/lib/cx'

export function Bone({ className, style }) {
  return <span aria-hidden className={cx('skeleton block', className)} style={style} />
}

export function Spinner({ size = 14, className }) {
  return <Loader2 size={size} className={cx('animate-spin', className)} />
}

export function LoadingNote({ children }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-muted">
      <Spinner size={12} /> {children}
    </span>
  )
}

const CARD_COUNTS = [3, 4, 2, 2, 3]

function CardShell({ i }) {
  return (
    <div className="border-[1.5px] border-hair bg-card p-3">
      <div className="flex items-center gap-2">
        <Bone className="size-3.5" />
        <Bone className="h-2.5 w-12" />
        <Bone className="ml-auto h-3 w-3" />
      </div>
      <Bone className="mt-3 h-3.5" style={{ width: `${70 + ((i * 17) % 25)}%` }} />
      {i % 2 === 0 && <Bone className="mt-1.5 h-3.5 w-1/2" />}
      <div className="mt-3 flex gap-1"><Bone className="h-3.5 w-14" /><Bone className="h-3.5 w-10" /></div>
      <div className="mt-3 flex items-center border-t border-dashed border-hair pt-2">
        <Bone className="h-3 w-12" />
        <Bone className="ml-auto size-6 rounded-full" />
      </div>
    </div>
  )
}

export function BoardSkeleton() {
  return (
    <div className="flex h-full gap-4 overflow-hidden px-4 pb-6 pt-1 md:px-8" aria-busy="true">
      {STATUSES.map((s, col) => (
        <section key={s.id} className="flex h-full w-[calc(100vw-2.5rem)] max-w-[340px] shrink-0 flex-col md:w-[296px]">
          <header className="mb-2.5 flex items-end gap-2 px-0.5">
            <span className="font-serif text-[34px] leading-[0.8] text-ink/10">{String(col + 1).padStart(2, '0')}</span>
            <div className="flex-1">
              <Bone className="h-3 w-24" />
              <Bone className="mt-1.5 h-2 w-10" />
            </div>
          </header>
          <div className="h-[3px] bg-hair" />
          <div className="flex flex-1 flex-col gap-2.5 border-x-[1.5px] border-b-[1.5px] border-dashed border-hair bg-sunk/30 p-2.5">
            {Array.from({ length: CARD_COUNTS[col] }, (_, i) => <CardShell key={i} i={i + col} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

export function RowsSkeleton({ rows = 5 }) {
  return (
    <div aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-hair px-3 py-3 last:border-0">
          <Bone className="h-6 w-1" />
          <Bone className="size-3.5" />
          <Bone className="h-2.5 w-14" />
          <Bone className="h-3" style={{ width: `${30 + ((i * 23) % 35)}%` }} />
          <Bone className="ml-auto h-4 w-20" />
          <Bone className="h-3 w-10" />
        </div>
      ))}
    </div>
  )
}

export function ListSkeleton() {
  return (
    <div className="px-4 pb-10 md:px-8">
      <div className="border-[1.5px] border-edge bg-card shadow-hard">
        <div className="flex gap-6 border-b-[1.5px] border-edge bg-paper px-3 py-2.5">
          {[10, 40, 16, 8, 10, 10].map((w, i) => <Bone key={i} className="h-2.5" style={{ width: `${w}%` }} />)}
        </div>
        <RowsSkeleton rows={9} />
      </div>
    </div>
  )
}

export function OverviewSkeleton() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-6 md:px-8 md:py-8" aria-busy="true">
      <Bone className="h-2.5 w-48" />
      <Bone className="mt-4 h-14 w-[min(520px,90%)]" />
      <Bone className="mt-4 h-4 w-[min(440px,80%)]" />
      <div className="mt-8 grid grid-cols-2 border-[1.5px] border-hair bg-card md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="border-hair p-5 not-last:border-r-[1.5px]">
            <Bone className="h-2.5 w-24" />
            <Bone className="mt-3 h-12 w-16" />
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.45fr_1fr]">
        <div>
          <Bone className="mb-3 h-3 w-32" />
          <div className="border-[1.5px] border-hair bg-card"><RowsSkeleton rows={4} /></div>
          <Bone className="mb-3 mt-8 h-3 w-20" />
          <div className="space-y-5 border-[1.5px] border-hair bg-card p-4">
            {[0, 1, 2].map((i) => <div key={i}><Bone className="h-3 w-40" /><Bone className="mt-2.5 h-2.5" /></div>)}
          </div>
        </div>
        <div>
          <Bone className="mb-3 h-3 w-28" />
          <div className="space-y-4 border-[1.5px] border-hair bg-card p-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="size-6 rounded-full" />
                <div className="flex-1"><Bone className="h-2.5 w-28" /><Bone className="mt-2 h-2" style={{ width: `${85 - i * 14}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function DrawerSkeleton() {
  return (
    <div className="flex-1 overflow-hidden" aria-busy="true">
      <div className="flex items-center gap-2 border-b-[1.5px] border-edge bg-card px-5 py-3.5">
        <Bone className="h-2.5 w-24" />
        <Bone className="h-2.5 w-14" />
        <span className="ml-auto"><LoadingNote>Loading ticket</LoadingNote></span>
      </div>
      <div className="px-4 pt-5 sm:px-6">
        <Bone className="h-8 w-4/5" />
        <Bone className="mt-2 h-8 w-1/2" />
        <Bone className="mt-3 h-2.5 w-56" />
      </div>
      <div className="mx-6 mt-5 border-[1.5px] border-hair bg-card">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-6 border-b border-hair px-3 py-3 last:border-0">
            <Bone className="h-2.5 w-16" />
            <Bone className="h-3" style={{ width: `${25 + ((i * 19) % 30)}%` }} />
          </div>
        ))}
      </div>
      <div className="px-4 pt-6 sm:px-6">
        <Bone className="h-2.5 w-24" />
        <Bone className="mt-3 h-24" />
      </div>
    </div>
  )
}
