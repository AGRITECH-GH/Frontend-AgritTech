import { MapPin } from "lucide-react";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import SetupField from "./SetupField";
import { ICON_SLOT, fieldClass } from "./fieldStyles";

const RegionField = ({ id, label, value, onChange, error }) => (
  <SetupField id={id} label={label} error={error}>
    {(inputProps) => (
      <div className="relative">
        <span className={ICON_SLOT}>
          <MapPin aria-hidden="true" size={16} />
        </span>
        <select
          {...inputProps}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClass(error)} py-2.5 pl-9 pr-3`}
        >
          <option value="">Select region</option>
          {GHANA_REGIONS.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>
    )}
  </SetupField>
);

export default RegionField;
