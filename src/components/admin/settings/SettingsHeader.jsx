/** The page's title banner. */
export default function SettingsHeader() {
  return (
    <div className="mb-6 rounded-2xl border border-border/60 bg-gradient-to-r from-emerald-50 to-white p-5 pl-12 shadow-sm lg:pl-5">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        System Settings
      </h1>
      <p className="mt-1 text-sm text-muted">
        Manage the product categories sellers list under and buyers browse by.
      </p>
    </div>
  );
}
