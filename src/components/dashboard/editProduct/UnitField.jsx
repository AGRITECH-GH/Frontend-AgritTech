import { PRODUCT_UNITS } from "@/lib/inventoryProducts";
import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

/** The unit the product is sold in. */
export default function UnitField({ value, onChange, idFor }) {
  return (
    <div>
      <label className={LABEL_CLASS} htmlFor={idFor("unit")}>
        Unit
      </label>
      <select id={idFor("unit")} name="unit" value={value} onChange={onChange} className={INPUT_CLASS}>
        {PRODUCT_UNITS.map((unit) => (
          <option key={unit} value={unit}>
            {unit}
          </option>
        ))}
      </select>
    </div>
  );
}
