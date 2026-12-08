import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, X } from "lucide-react";

/** Why the order wasn't placed, with the cart's problems when there are any. */
const CheckoutError = ({ error, onDismiss }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
    role="alert"
  >
    <AlertCircle aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
    <div className="min-w-0 flex-1">
      <p>{error.message}</p>
      {error.issues.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {error.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      )}
      {error.backToCart && (
        <Link to="/cart" className="mt-2 inline-block font-semibold underline underline-offset-2 hover:text-red-800">
          Update your cart
        </Link>
      )}
    </div>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss message"
      className="shrink-0 rounded-md opacity-60 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
    >
      <X aria-hidden="true" size={16} />
    </button>
  </motion.div>
);

export default CheckoutError;
