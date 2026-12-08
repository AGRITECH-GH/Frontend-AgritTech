import { motion } from "framer-motion";
import { Banknote, CreditCard } from "lucide-react";
import { transition } from "@/motionConfig";
import { PAYMENT_METHODS } from "@/lib/checkout";

const ICONS = { CASH_ON_DELIVERY: Banknote, PAY_ONLINE: CreditCard };

/** The payment methods as a radio group of cards. */
const PaymentMethodPicker = ({ paymentMethod, onChange }) => (
  <motion.fieldset
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ ...transition, delay: 0.05 }}
    className="min-w-0 rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <legend className="sr-only">Payment method</legend>
    <h2 aria-hidden="true" className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
      <CreditCard className="h-4 w-4 text-primary" />
      Payment method
    </h2>
    <div className="grid gap-3 sm:grid-cols-2">
      {PAYMENT_METHODS.map((method) => {
        const Icon = ICONS[method.value];
        const checked = paymentMethod === method.value;
        return (
          <label
            key={method.value}
            className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-1 ${
              checked ? "border-primary bg-green-50" : "border-border bg-[#f8faf4] hover:border-primary/50"
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={checked}
              onChange={() => onChange(method.value)}
              aria-labelledby={`payment-${method.value}-label`}
              aria-describedby={`payment-${method.value}-description`}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span className="min-w-0">
              <span
                id={`payment-${method.value}-label`}
                className={`flex items-center gap-2 text-sm font-semibold ${checked ? "text-primary" : "text-foreground"}`}>
                <Icon aria-hidden="true" className="h-4 w-4" />
                {method.label}
              </span>
              <span id={`payment-${method.value}-description`} className="mt-0.5 block text-xs text-muted">
                {method.description}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  </motion.fieldset>
);

export default PaymentMethodPicker;
