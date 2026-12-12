import { PRODUCT_UNITS } from "@/lib/inventoryProducts";
import { unitLabel } from "@/lib/productEditor";
import { LABEL_CLASS, boxClass } from "./fieldStyles";

/** The unit the product is sold in. */
export default function UnitField({ value, onChange, idFor }) {
  return (
    <div>
      <label className={LABEL_CLASS} htmlFor={idFor("unit")}>
        Unit
      </label>
      <select
        id={idFor("unit")}
        name="unit"
        value={value}
        onChange={onChange}
        className={`mt-1 w-full px-3 py-2 text-gray-900 focus:outline-none sm:w-1/3 ${boxClass(false)}`}
      >
        {PRODUCT_UNITS.map((unit) => (
          <option key={unit} value={unit}>
            {unitLabel(unit)}
          </option>
        ))}
      </select>
    </div>
  );
}
