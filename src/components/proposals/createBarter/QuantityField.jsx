import FieldError from "./FieldError";
import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

export default function QuantityField({ value, error, onChange }) {
  return (
    <div>
      <label htmlFor="barter-offered-qty" className={LABEL_CLASS}>
        Offered quantity
      </label>
      <input
        id="barter-offered-qty"
        type="number"
        min="0"
        step="0.01"
        placeholder="Enter quantity from your offered listing…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
      />
      <FieldError message={error} />
    </div>
  );
}
