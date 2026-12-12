/** A titled panel that says so when it has nothing to show. */
export default function ProfileSection({ title, isEmpty, emptyMessage, children }) {
  return (
    <section className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {isEmpty ? <p className="text-sm text-muted">{emptyMessage}</p> : children}
    </section>
  );
}
