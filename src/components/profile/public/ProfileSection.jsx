/** A titled panel that says so when it has nothing to show. */
export default function ProfileSection({ id, title, note, isEmpty, emptyMessage, children }) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        {note && <p className="text-xs text-muted">{note}</p>}
      </div>
      {isEmpty ? <p className="text-sm text-muted">{emptyMessage}</p> : children}
    </section>
  );
}
