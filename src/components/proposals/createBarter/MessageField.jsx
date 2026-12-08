import { INPUT_CLASS, LABEL_CLASS } from "./fieldStyles";

export default function MessageField({ value, onChange }) {
  return (
    <div>
      <label htmlFor="barter-message" className={LABEL_CLASS}>
        Message (optional)
      </label>
      <textarea
        id="barter-message"
        placeholder="Add a message to your barter request…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className={`${INPUT_CLASS} resize-none`}
      />
    </div>
  );
}
