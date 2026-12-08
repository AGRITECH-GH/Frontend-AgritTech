import { errorIdFor } from "./fieldStyles";

/** A label, its control and the control's error message. */
const FormField = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">
      {label}
    </label>
    {children}
    {error && (
      <p id={errorIdFor(id)} className="mt-1 text-xs text-red-500">
        {error}
      </p>
    )}
  </div>
);

export default FormField;
