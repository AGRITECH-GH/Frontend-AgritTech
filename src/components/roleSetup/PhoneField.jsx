import { Phone } from "lucide-react";
import SetupField from "./SetupField";
import { FIELD_BASE, ICON_SLOT } from "./fieldStyles";

const PhoneField = ({ value, onChange }) => (
  <SetupField label="Phone number">
    <div className="relative">
      <span className={ICON_SLOT}>
        <Phone size={16} />
      </span>
      <input
        type="tel"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. +233 24 000 0000"
        className={`${FIELD_BASE} py-2.5 pl-9 pr-3`}
      />
    </div>
  </SetupField>
);

export default PhoneField;
