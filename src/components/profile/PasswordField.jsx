import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** A labelled password input with a show/hide toggle. */
const PasswordField = ({ label, value, onChange, autoComplete }) => {
  const [isVisible, setIsVisible] = useState(false);
  return (
    <label className="block text-sm text-gray-700">
      {label}
      <div className="relative mt-1">
        <input
          type={isVisible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 pr-10 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-primary/50"
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </label>
  );
};

export default PasswordField;
