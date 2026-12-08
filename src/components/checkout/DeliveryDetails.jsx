import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { transition } from "@/motionConfig";
import { COUNTER_FROM, DELIVERY_ADDRESS_MAX_LENGTH, NOTES_MAX_LENGTH } from "@/lib/checkout";

const FIELD_CLASS =
  "mt-1 w-full rounded-xl border bg-[#f8faf4] px-3 py-2.5 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:border-primary";

const CharacterCount = ({ id, length, max }) =>
  length >= max * COUNTER_FROM ? (
    <p id={id} className={`mt-1 text-right text-xs ${length >= max ? "text-red-600" : "text-muted"}`}>
      {length.toLocaleString("en-GB")} / {max.toLocaleString("en-GB")}
    </p>
  ) : null;

/** A labelled textarea with its error and, near the limit, a character count. */
const TextField = ({ name, label, hint, value, onChange, error, max, rows, ...props }) => {
  const id = `checkout-${name}`;
  const errorId = `${id}-error`;
  const countId = `${id}-count`;
  const hintId = `${id}-hint`;
  const showCount = value.length >= max * COUNTER_FROM;
  const describedBy = [hint && hintId, error && errorId, showCount && countId].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={max}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={`${FIELD_CLASS} ${error ? "border-red-400" : "border-border"}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
      <CharacterCount id={countId} length={value.length} max={max} />
    </div>
  );
};

const DeliveryDetails = ({ deliveryAddress, onDeliveryAddressChange, notes, onNotesChange, errors }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={transition}
    className="space-y-4 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
      <MapPin aria-hidden="true" className="h-4 w-4 text-primary" />
      Delivery
    </h2>

    <TextField
      name="deliveryAddress"
      label="Delivery address"
      hint="Include the town and a landmark the farmer can find."
      rows={3}
      value={deliveryAddress}
      onChange={onDeliveryAddressChange}
      error={errors.deliveryAddress}
      max={DELIVERY_ADDRESS_MAX_LENGTH}
      placeholder="e.g. 12 Nkrumah Ave, Accra, near the post office"
      autoComplete="street-address"
    />

    <TextField
      name="notes"
      label="Notes for the farmer (optional)"
      rows={2}
      value={notes}
      onChange={onNotesChange}
      error={errors.notes}
      max={NOTES_MAX_LENGTH}
      placeholder="e.g. Please call before delivery"
    />
  </motion.div>
);

export default DeliveryDetails;
