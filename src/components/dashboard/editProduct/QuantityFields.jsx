import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

const NumberField = ({ name, label, value, onChange, idFor, step, placeholder }) => (
  <div>
    <label className={LABEL_CLASS} htmlFor={idFor(name)}>
      {label}
    </label>
    <input
      type="number"
      id={idFor(name)}
      name={name}
      value={value}
      onChange={onChange}
      step={step}
      min="0"
      className={INPUT_CLASS}
      placeholder={placeholder}
    />
  </div>
);

/** Price, stock and the smallest order. */
export default function QuantityFields({ values, onChange, idFor }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className={LABEL_CLASS} htmlFor={idFor("pricePerUnit")}>
          Price Per Unit
        </label>
        <div className="mt-1 flex items-center">
          <span className="text-gray-500">₵</span>
          <input
            type="number"
            id={idFor("pricePerUnit")}
            name="pricePerUnit"
            value={values.pricePerUnit}
            onChange={onChange}
            step="0.01"
            min="0"
            className="ml-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="0.00"
          />
        </div>
      </div>

      <NumberField
        name="quantityAvailable"
        label="Quantity Available"
        value={values.quantityAvailable}
        onChange={onChange}
        idFor={idFor}
        step="1"
        placeholder="0"
      />
      <NumberField
        name="minimumOrderQty"
        label="Minimum Order Quantity"
        value={values.minimumOrderQty}
        onChange={onChange}
        idFor={idFor}
        step="0.01"
        placeholder="0"
      />
    </div>
  );
}
