import { CheckCircle2, FileText } from "lucide-react";
import { FARMER_DOCUMENTS } from "@/lib/roleSetup";
import RegionField from "./RegionField";
import SetupField from "./SetupField";
import { fieldClass } from "./fieldStyles";

const FILE_INPUT =
  "file:mr-3 file:rounded-lg file:border-0 file:bg-green-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-green-700";

const OnFile = () => (
  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
    On file
  </span>
);

const Required = () => <span className="text-xs font-semibold text-amber-700">Required</span>;

/** One document: required when the server doesn't have it, else optional to replace. */
const DocumentField = ({ id, label, onFile, file, error, onChange }) => (
  <SetupField
    id={id}
    label={label}
    hint={onFile && !file ? "We have this already. Choose a file only to replace it." : "JPG, PNG, WEBP or PDF, up to 10 MB."}
    status={onFile ? <OnFile /> : <Required />}
    error={error}
  >
    {(inputProps) => (
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
          <FileText aria-hidden="true" size={16} />
        </span>
        <input
          {...inputProps}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(event) => onChange(event.target.files?.[0] || null)}
          className={`${fieldClass(error)} py-2.5 pl-9 pr-3 ${FILE_INPUT}`}
        />
      </div>
    )}
  </SetupField>
);

const FarmerFields = ({ form, setField, errors, fieldId, missingFields }) => (
  <>
    <RegionField
      id={fieldId("region")}
      label="Region"
      value={form.region}
      onChange={(value) => setField("region", value)}
      error={errors.region}
    />

    <fieldset className="space-y-4">
      <legend className="mb-2 text-sm font-semibold text-foreground">Documents</legend>
      {FARMER_DOCUMENTS.map(({ field, label }) => (
        <DocumentField
          key={field}
          id={fieldId(field)}
          label={label}
          onFile={!missingFields.includes(field)}
          file={form[field]}
          error={errors[field]}
          onChange={(file) => setField(field, file)}
        />
      ))}
    </fieldset>
  </>
);

export default FarmerFields;
