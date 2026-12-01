import { userById } from '@/data/users'
import { cx } from '@/lib/cx'

const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('')

const SIZES = {
  xs: 'size-5 text-[9px]',
  sm: 'size-6 text-[10px]',
  md: 'size-8 text-xs',
  lg: 'size-11 text-sm',
}

export function Avatar({ userId, size = 'sm', className, ring = true }) {
  const user = userById[userId]
  if (!user) {
    return (
      <span
        title="Unassigned"
        className={cx('inline-grid place-items-center rounded-full border-[1.5px] border-dashed border-muted text-muted', SIZES[size], className)}
      >
        ?
      </span>
    )
  }
  return (
    <span
      title={user.name}
      style={{ backgroundColor: user.color }}
      className={cx(
        'inline-grid shrink-0 place-items-center rounded-full font-mono font-semibold text-[#fbf8f2]',
        ring && 'border-[1.5px] border-edge',
        SIZES[size],
        className,
      )}
    >
      {initials(user.name)}
    </span>
  )
}

export function AvatarStack({ ids, size = 'sm', max = 4 }) {
  const shown = ids.slice(0, max)
  return (
    <div className="flex -space-x-1.5">
      {shown.map((id) => <Avatar key={id} userId={id} size={size} />)}
      {ids.length > max && (
        <span className="inline-grid size-6 place-items-center rounded-full border-[1.5px] border-edge bg-card font-mono text-[10px]">
          +{ids.length - max}
        </span>
      )}
    </div>
  )
}
