import { FileText } from "lucide-react";
import RegionField from "./RegionField";
import SetupField from "./SetupField";
import { FIELD_BASE, FILE_INPUT, ICON_SLOT } from "./fieldStyles";

const DocumentInput = ({ onChange, withIcon }) => (
  <input
    type="file"
    accept="image/*,.pdf"
    onChange={(event) => onChange(event.target.files?.[0] || null)}
    className={`${FIELD_BASE} py-2.5 ${withIcon ? "pl-9" : "pl-3"} pr-3 ${FILE_INPUT}`}
  />
);

const FarmerFields = ({ form, setField }) => (
  <>
    <RegionField label="Region" value={form.region} onChange={(value) => setField("region", value)} />

    <SetupField label="National ID document">
      <div className="relative">
        <span className={ICON_SLOT}>
          <FileText size={16} />
        </span>
        <DocumentInput withIcon onChange={(file) => setField("nationalId", file)} />
      </div>
    </SetupField>

    <SetupField label="Farm registration document">
      <DocumentInput onChange={(file) => setField("farmRegistration", file)} />
    </SetupField>

    <SetupField label="Business certificate document">
      <DocumentInput onChange={(file) => setField("businessCertificate", file)} />
    </SetupField>
  </>
);

export default FarmerFields;
