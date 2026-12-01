import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { USERS, DEMO_PASSWORD } from '@/data/users'
import { cx } from '@/lib/cx'
import { Avatar } from '@/components/ui/Avatar'
import { Logo } from '@/layouts/Sidebar'
import { PriorityGlyph, StatusStamp, TypeGlyph } from '@/components/ui/Glyphs'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, login, status, error, clearError } = useAuthStore()
  const [email, setEmail] = useState(USERS[0].email)
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(null)
  const from = location.state?.from?.pathname ?? '/'

  if (user) return <Navigate to={from} replace />

  const signIn = async (e, as) => {
    e?.preventDefault()
    const creds = as ? { email: as.email, password: DEMO_PASSWORD } : { email, password }
    setPending(as?.id ?? 'form')
    if (as) { setEmail(as.email); setPassword(DEMO_PASSWORD) }
    const ok = await login(creds.email, creds.password)
    setPending(null)
    if (ok) navigate(from, { replace: true })
  }
  const loading = status === 'loading'

  return (
    <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
      {/* Left: the pitch */}
      <section className="relative hidden overflow-hidden bg-side p-12 text-side-ink lg:flex lg:flex-col">
        <Logo />
        <div className="mt-auto max-w-lg">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-side-muted">Project and issue tracking</p>
          <h1 className="mt-4 font-serif text-[76px] leading-[0.95]">
            Plan, track,<br />and <em className="text-accent">deliver</em>.
          </h1>
          <p className="mt-5 max-w-sm text-side-ink/70">
            Kanban boards, sortable lists, and a full change history for every ticket.
          </p>
        </div>

        <div className="pointer-events-none absolute right-[-40px] top-[90px] w-[340px] select-none">
          <FakeCard className="rotate-[6deg]" k="KEN-42" type="bug" pr="urgent" status="in_progress" title="Card lands one slot low when filtered" />
          <FakeCard className="-mt-6 ml-[-70px] rotate-[-4deg]" k="MOB-7" type="story" pr="high" status="review" title="Biometric unlock on iOS" />
          <FakeCard className="-mt-4 ml-[10px] rotate-[2deg]" k="OPS-3" type="task" pr="medium" status="done" title="Error budget dashboard" />
        </div>
        <div className="mt-12 flex gap-6 font-mono text-[10.5px] text-side-muted">
          <span>⌘K command palette</span><span>⌘Z undo anything</span><span>C new ticket</span>
        </div>
      </section>

      {/* Right: the form */}
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 lg:hidden"><Logo inverted={false} /></div>
          <h2 className="font-serif text-[44px] leading-none">Sign in</h2>
          <p className="mt-2 text-sm text-muted">
            Demo accounts use the password <code className="bg-butter px-1 font-mono text-[12px] text-ink">{DEMO_PASSWORD}</code>
          </p>

          <form onSubmit={signIn} className="mt-8 space-y-4">
            <label className="block">
              <span className="label-eyebrow">Email</span>
              <input className="field mt-1.5" type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearError() }} autoComplete="username" />
            </label>
            <label className="block">
              <span className="label-eyebrow">Password</span>
              <input className="field mt-1.5" type="password" value={password} onChange={(e) => { setPassword(e.target.value); clearError() }} placeholder="••••••••" autoComplete="current-password" />
            </label>
            {error && (
              <div className="anim-rise flex items-start gap-2 border-[1.5px] border-accent bg-accent/10 px-3 py-2 text-sm text-accent">
                <span className="text-ink">{error}</span>
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary h-11 w-full text-[15px]">
              {pending === 'form' ? <Loader2 size={17} className="animate-spin" /> : <>Continue <ArrowRight size={16} /></>}
            </button>
          </form>

          <div className="my-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-hair" />
            <span className="label-eyebrow">or sign in as</span>
            <span className="h-px flex-1 bg-hair" />
          </div>

          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {USERS.map((u) => (
              <li key={u.id}>
                <button
                  onClick={() => signIn(null, u)}
                  disabled={loading}
                  className={cx(
                    'flex w-full items-center gap-2.5 border-[1.5px] border-edge bg-card px-2.5 py-2 text-left transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-hard-sm disabled:opacity-50',
                  )}
                >
                  {pending === u.id ? <Loader2 size={20} className="mx-1.5 animate-spin" /> : <Avatar userId={u.id} size="md" />}
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold">{u.name}</span>
                    <span className="block truncate font-mono text-[10px] text-muted">{u.role}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}

function FakeCard({ k, title, type, pr, status, className }) {
  return (
    <div className={cx('border-[1.5px] border-side-ink bg-[#fbf8f2] p-3.5 text-[#1c1a15] shadow-[6px_6px_0_0_#e0522c]', className)} data-theme="bone">
      <div className="mb-1.5 flex items-center gap-2">
        <TypeGlyph type={type} size={13} />
        <span className="font-mono text-[10.5px] text-[#776f61]">{k}</span>
        <span className="ml-auto"><PriorityGlyph priority={pr} /></span>
      </div>
      <div className="text-[15px] font-medium">{title}</div>
      <div className="mt-3"><StatusStamp status={status} compact /></div>
    </div>
  )
}
