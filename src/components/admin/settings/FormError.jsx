/** A dialog's error, announced when it appears. */
export default function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-700">
      {message}
    </p>
  );
}
