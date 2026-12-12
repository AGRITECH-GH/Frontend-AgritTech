import { GHANA_REGIONS } from "@/lib/ghanaRegions";
import { INPUT_CLASS } from "./fieldStyles";

export default function RegionSelect({ value, onChange }) {
  return (
    <select id="region" value={value} onChange={(e) => onChange("region", e.target.value)} className={INPUT_CLASS}>
      <option value="">Select a region</option>
      {GHANA_REGIONS.map((region) => (
        <option key={region} value={region}>
          {region}
        </option>
      ))}
    </select>
  );
}
