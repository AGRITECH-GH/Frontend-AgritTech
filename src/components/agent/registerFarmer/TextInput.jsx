import { INPUT_CLASS } from "./fieldStyles";

/** A text-like input bound to one registration field. */
export default function TextInput({ id, type = "text", value, onChange, placeholder }) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(id, e.target.value)}
      className={INPUT_CLASS}
      placeholder={placeholder}
    />
  );
}
