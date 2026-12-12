import { LABEL_CLASS } from "./fieldStyles";

/** A labelled field with its problem underneath. */
export default function FormField({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
