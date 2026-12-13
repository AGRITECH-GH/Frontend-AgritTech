import { BIO_MAX_LENGTH } from "@/lib/roleSetup";
import RegionField from "./RegionField";
import SetupField from "./SetupField";
import { fieldClass } from "./fieldStyles";

const AgentFields = ({ form, commissionRange, setField, errors, fieldId }) => (
  <>
    <RegionField
      id={fieldId("assignedRegion")}
      label="Region you cover"
      value={form.assignedRegion}
      onChange={(value) => setField("assignedRegion", value)}
      error={errors.assignedRegion}
    />

    <SetupField
      id={fieldId("commissionRate")}
      label="Commission rate (%)"
      hint={`Farmers see this rate when they choose an agent. From ${commissionRange.min}% to ${commissionRange.max}% of their sales.`}
      error={errors.commissionRate}
    >
      {(inputProps) => (
        <input
          {...inputProps}
          type="text"
          inputMode="decimal"
          value={form.commissionRate}
          onChange={(event) => setField("commissionRate", event.target.value)}
          className={`${fieldClass(errors.commissionRate)} px-3 py-2.5`}
        />
      )}
    </SetupField>

    <SetupField
      id={fieldId("bio")}
      label="Short bio"
      hint="Say where you work and how you help farmers."
      error={errors.bio}
    >
      {(inputProps) => (
        <textarea
          {...inputProps}
          rows={4}
          maxLength={BIO_MAX_LENGTH}
          value={form.bio}
          onChange={(event) => setField("bio", event.target.value)}
          placeholder="e.g. I have helped farmers around Tamale sell their maize for six years."
          className={`${fieldClass(errors.bio)} resize-none px-3 py-2.5`}
        />
      )}
    </SetupField>
  </>
);

export default AgentFields;
