import { MESSAGE_MAX_LENGTH } from "@/lib/barterOffer";
import OfferField from "./OfferField";
import { inputClass } from "./fieldStyles";

export default function MessageField({ id, value, error, onChange }) {
  return (
    <OfferField id={id} label="Message (optional)" hint={`${value.trim().length}/${MESSAGE_MAX_LENGTH}`} error={error}>
      {(fieldProps) => (
        <textarea
          {...fieldProps}
          placeholder="Say when and where you can swap…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className={`${inputClass(Boolean(error))} resize-none`}
        />
      )}
    </OfferField>
  );
}
