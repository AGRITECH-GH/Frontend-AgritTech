import { motion } from "framer-motion";
import { AlertCircle, CreditCard } from "lucide-react";
import { transition } from "@/motionConfig";
import { PAYMENT_METHODS } from "@/lib/checkout";

const PaymentMethodPicker = ({ paymentMethod, onChange, needsVerifiedEmail }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ ...transition, delay: 0.05 }}
    className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm sm:p-6"
  >
    <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
      <CreditCard className="h-4 w-4 text-primary" />
      Payment Method
    </h2>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {PAYMENT_METHODS.map((method) => (
        <button
          key={method.value}
          type="button"
          onClick={() => onChange(method.value)}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-3 py-4 text-center transition-colors ${
            paymentMethod === method.value
              ? "border-primary bg-green-50 text-primary"
              : "border-border bg-[#f8faf4] text-muted hover:border-primary/50"
          }`}
        >
          <span className="text-2xl">{method.icon}</span>
          <span className="text-xs font-semibold leading-tight">{method.label}</span>
        </button>
      ))}
    </div>
    {needsVerifiedEmail && (
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
        <AlertCircle className="h-4 w-4 shrink-0" />
        Online payments require a verified email address.
      </div>
    )}
  </motion.div>
);

export default PaymentMethodPicker;
