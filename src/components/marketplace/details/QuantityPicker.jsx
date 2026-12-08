const STEP_CLASS =
  "w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-[#f5f6f1] transition";

const QuantityPicker = ({ quantity, onChange, onIncrease, onDecrease }) => (
  <div>
    <label className="block text-sm font-semibold text-foreground mb-2">
      Quantity
    </label>
    <div className="flex items-center gap-2">
      <button aria-label="Decrease quantity" onClick={onDecrease} className={STEP_CLASS}>
        −
      </button>
      <input
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => onChange(e.target.value)}
        className="w-20 text-center rounded-lg border border-border px-2 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1 focus:border-primary"
      />
      <button aria-label="Increase quantity" onClick={onIncrease} className={STEP_CLASS}>
        +
      </button>
    </div>
  </div>
);

export default QuantityPicker;
