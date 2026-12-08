import { Phone } from "lucide-react";
import SetupField from "./SetupField";
import { ICON_SLOT, fieldClass } from "./fieldStyles";

const PhoneField = ({ id, value, onChange, error }) => (
  <SetupField id={id} label="Phone number" error={error}>
    {(inputProps) => (
      <div className="relative">
        <span className={ICON_SLOT}>
          <Phone aria-hidden="true" size={16} />
        </span>
        <input
          {...inputProps}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="e.g. 024 000 0000"
          className={`${fieldClass(error)} py-2.5 pl-9 pr-3`}
        />
      </div>
    )}
  </SetupField>
);

export default PhoneField;
