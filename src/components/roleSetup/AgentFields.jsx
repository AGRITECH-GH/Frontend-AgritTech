import { UserCircle2 } from "lucide-react";
import RegionField from "./RegionField";
import SetupField from "./SetupField";
import { FIELD_BASE } from "./fieldStyles";

const AgentFields = ({ form, setField }) => (
  <>
    <RegionField
      label="Assigned region"
      value={form.assignedRegion}
      onChange={(value) => setField("assignedRegion", value)}
    />

    <SetupField label="Commission rate (%)">
      <input
        type="number"
        min="0"
        max="100"
        step="0.1"
        value={form.commissionRate}
        onChange={(event) => setField("commissionRate", event.target.value)}
        placeholder="e.g. 5.0"
        className={`${FIELD_BASE} px-3 py-2.5`}
      />
    </SetupField>

    <SetupField label="Agent bio">
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-3 text-gray-400">
          <UserCircle2 size={16} />
        </span>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(event) => setField("bio", event.target.value)}
          placeholder="Tell users about your experience and services"
          className={`${FIELD_BASE} resize-none py-2.5 pl-9 pr-3`}
        />
      </div>
    </SetupField>
  </>
);

export default AgentFields;
