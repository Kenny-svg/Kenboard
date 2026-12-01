export function Section({ title, aside, children }) {
  return (
    <section className="px-4 pt-6 sm:px-6">
      <div className="mb-2 flex items-center gap-3">
        <h3 className="label-eyebrow">{title}</h3>
        <span className="h-px flex-1 bg-hair" />
        {aside}
      </div>
      {children}
    </section>
  )
}
