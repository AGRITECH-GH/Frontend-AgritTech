/** A field's error under it; the field points to it by id. */
export default function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs text-red-500 mt-1.5">
      {message}
    </p>
  );
}
