/** Whether buyers may negotiate the price. */
export default function NegotiableField({ checked, onChange, idFor }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-3">
      <div>
        <label htmlFor={idFor("negotiable")} className="block text-sm font-medium text-gray-900">
          Price negotiable
        </label>
        <p id={idFor("negotiable-hint")} className="text-xs text-gray-600">
          Let buyers offer a different price.
        </p>
      </div>
      <input
        type="checkbox"
        id={idFor("negotiable")}
        aria-describedby={idFor("negotiable-hint")}
        name="negotiable"
        checked={!!checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 rounded border-gray-300"
      />
    </div>
  );
}
