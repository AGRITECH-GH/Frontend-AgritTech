import FieldError from "./FieldError";
import { LABEL_CLASS, boxClass } from "./fieldStyles";

/** A number box with its currency before it and unit after it. */
const NumberField = ({ name, label, hint, prefix, suffix, value, error, onChange, idFor, step }) => {
  const hintId = hint ? idFor(`${name}-hint`) : null;
  const errorId = error ? idFor(`${name}-error`) : null;
  return (
    <div>
      <label className={LABEL_CLASS} htmlFor={idFor(name)}>
        {label}
        {hint && (
          <span id={hintId} className="ml-1 font-normal text-gray-500">
            {hint}
          </span>
        )}
      </label>
      <div className={`mt-1 flex items-center ${boxClass(error)}`}>
        {prefix && <span className="pl-3 text-sm text-gray-500">{prefix}</span>}
        <input
          type="number"
          inputMode="decimal"
          id={idFor(name)}
          name={name}
          value={value}
          onChange={onChange}
          step={step}
          min="0"
          aria-invalid={Boolean(error)}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          className="w-full min-w-0 rounded-lg bg-transparent px-3 py-2 text-gray-900 focus:outline-none"
        />
        <span className="whitespace-nowrap pr-3 text-sm text-gray-500">{suffix}</span>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
};

/** Price, stock and the smallest order, each in the product's unit. */
export default function QuantityFields({ values, errors, unit, units, onChange, idFor }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <NumberField
        name="pricePerUnit"
        label="Price"
        prefix="GH₵"
        suffix={`/ ${unit}`}
        value={values.pricePerUnit}
        error={errors.pricePerUnit}
        onChange={onChange}
        idFor={idFor}
        step="0.01"
      />
      <NumberField
        name="quantityAvailable"
        label="In stock"
        suffix={units}
        value={values.quantityAvailable}
        error={errors.quantityAvailable}
        onChange={onChange}
        idFor={idFor}
        step="any"
      />
      <NumberField
        name="minimumOrderQty"
        label="Minimum order"
        hint="(optional)"
        suffix={units}
        value={values.minimumOrderQty}
        error={errors.minimumOrderQty}
        onChange={onChange}
        idFor={idFor}
        step="any"
      />
    </div>
  );
}
