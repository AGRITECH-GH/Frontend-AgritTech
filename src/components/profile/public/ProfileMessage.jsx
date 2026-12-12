const TONES = {
  neutral: "rounded-2xl border border-dashed border-border bg-white p-12 text-center text-muted",
  error: "rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700",
};

/** The page's single message while it loads, or when there's no profile to show. */
export default function ProfileMessage({ tone = "neutral", children }) {
  return <div className={TONES[tone]}>{children}</div>;
}
