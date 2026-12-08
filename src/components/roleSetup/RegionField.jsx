import { MapPin } from "lucide-react";
import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import SetupField from "./SetupField";
import { FIELD_BASE, ICON_SLOT } from "./fieldStyles";

const RegionField = ({ label, value, onChange }) => (
  <SetupField label={label}>
    <div className="relative">
      <span className={ICON_SLOT}>
        <MapPin size={16} />
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${FIELD_BASE} py-2.5 pl-9 pr-3`}
      >
        <option value="">Select region</option>
        {GHANA_REGIONS.map((region) => (
          <option key={region} value={region}>
            {region}
          </option>
        ))}
      </select>
    </div>
  </SetupField>
);

export default RegionField;
