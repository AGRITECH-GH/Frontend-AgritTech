export default function DashboardWelcome({ name }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {name}!</h1>
        <p className="mt-0.5 text-sm text-muted">Here&apos;s what is happening on your farm today.</p>
      </div>
    </div>
  );
}
