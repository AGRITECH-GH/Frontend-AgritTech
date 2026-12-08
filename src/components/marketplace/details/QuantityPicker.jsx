import { useId } from "react";

const STEP_CLASS =
  "w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-[#f5f6f1] transition disabled:cursor-not-allowed disabled:opacity-50";

/** Quantity box with steppers, kept between the minimum order and the stock. */
const QuantityPicker = ({ quantity, limits, unit, onChange, onIncrease, onDecrease }) => {
  const inputId = useId();
  const hintId = useId();
  const value = Number(quantity);
  const hasMax = Number.isFinite(limits.max);

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-semibold text-foreground mb-2">
        Quantity
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={onDecrease}
          disabled={value <= limits.min}
          className={STEP_CLASS}
        >
          −
        </button>
        <input
          id={inputId}
          type="number"
          min={limits.min}
          max={hasMax ? limits.max : undefined}
          value={quantity}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hintId}
          className="w-20 text-center rounded-lg border border-border px-2 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-primary"
        />
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={onIncrease}
          disabled={hasMax && value >= limits.max}
          className={STEP_CLASS}
        >
          +
        </button>
      </div>
      <p id={hintId} className="mt-2 text-xs text-muted">
        {hasMax
          ? `Order between ${limits.min} and ${limits.max} ${unit || "units"}.`
          : `Minimum order ${limits.min} ${unit || "units"}.`}
      </p>
    </div>
  );
};

export default QuantityPicker;
