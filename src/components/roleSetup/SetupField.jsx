/**
 * A labelled field on the role setup form, with an optional hint, a status
 * beside the label and its error. The child gets the ids and aria props
 * for its input.
 */
const SetupField = ({ id, label, hint, status, error, children }) => {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {status}
      </div>
      {hint && (
        <p id={hintId} className="-mt-1 mb-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {children({ id, "aria-describedby": describedBy, "aria-invalid": Boolean(error) })}
      {error && (
        <p id={errorId} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default SetupField;
