export default function DashboardWelcome({ name }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-foreground">Welcome back{name ? `, ${name}` : ""}!</h1>
      <p className="mt-0.5 text-sm text-muted">Here&apos;s what is happening on your farm today.</p>
    </div>
  );
}
