import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

/** One KYC document: choose a file, then see its name. */
export default function DocumentField({ document, file, error, onChange }) {
  const { field, label } = document;
  return (
    <div>
      <label htmlFor={field} className={LABEL_CLASS}>
        {label}
      </label>
      <input
        id={field}
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => {
          onChange(field, e.target.files?.[0] || null);
        }}
        className={INPUT_CLASS}
      />
      {file && <p className="mt-1 text-xs text-green-600">✓ {file.name}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
