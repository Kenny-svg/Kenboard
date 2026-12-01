import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid h-full place-items-center px-6">
      <div className="max-w-md rotate-[-1.5deg] border-[1.5px] border-edge bg-card p-8 text-center shadow-hard-lg">
        <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Error · 404</div>
        <h1 className="mt-3 font-serif text-5xl">Page not found</h1>
        <p className="mt-3 text-sm text-muted">This page doesn’t exist or the project was removed.</p>
        <Link to="/" className="btn-primary mt-6">Back to overview</Link>
      </div>
    </div>
  )
}
