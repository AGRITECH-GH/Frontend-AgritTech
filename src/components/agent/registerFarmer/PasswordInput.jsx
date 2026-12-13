import { useState } from "react";
import { inputClass } from "./fieldStyles";

/** The password the agent sets for the farmer, which they can show to copy it out. */
export default function PasswordInput({ value, onChange, onBlur, invalid, ...fieldProps }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <input
        {...fieldProps}
        type={shown ? "text" : "password"}
        autoComplete="new-password"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        className={`${inputClass(invalid)} pr-16`}
      />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-pressed={shown}
        aria-label={shown ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 rounded-r-xl px-3 text-xs font-semibold text-primary hover:underline"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
