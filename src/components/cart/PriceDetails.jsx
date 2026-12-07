import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { transition } from "@/motionConfig";
import { CART_TAX_RATE, formatCartCurrency } from "@/lib/cartPricing";

const TAX_LABEL = `Tax (${CART_TAX_RATE * 100}%)`;

const PriceRow = ({ label, value }) => (
  <div className="flex justify-between text-sm">
    <span className="text-muted">{label}</span>
    <span className="font-medium text-foreground">{value}</span>
  </div>
);

const PriceDetails = ({
  selectedCount,
  subtotal,
  tax,
  total,
  issues,
  isValidated,
  isValidating,
  onValidate,
  onCheckout,
}) => (
  <motion.aside
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={transition}
    className="space-y-4"
  >
    <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-foreground">Price Details</h2>

      <div className="space-y-3 border-b border-border/60 pb-4">
        <PriceRow label="Selected Items" value={selectedCount} />
        <PriceRow label="Subtotal" value={formatCartCurrency(subtotal)} />
        <PriceRow label={TAX_LABEL} value={formatCartCurrency(tax)} />
      </div>

      <div className="flex justify-between py-4">
        <span className="font-semibold text-foreground">Total Amount</span>
        <span className="text-lg font-bold text-primary">{formatCartCurrency(total)}</span>
      </div>

      {issues.length > 0 && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {issues.join(", ")}
        </div>
      )}

      {isValidated ? (
        <>
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-xs text-green-700">
            <CheckCircle2 className="h-4 w-4" />
            Cart validated successfully. You can proceed to checkout.
          </div>
          <Button type="button" onClick={onCheckout} className="w-full">
            Place Order
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </>
      ) : (
        <Button
          type="button"
          onClick={onValidate}
          disabled={isValidating || selectedCount === 0}
          className="w-full"
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          {isValidating ? "Validating Cart..." : "Validate Cart"}
        </Button>
      )}

      <Link
        to="/marketplace"
        className="mt-3 block text-center text-sm font-medium text-primary transition-colors hover:text-green-700"
      >
        Continue Shopping
      </Link>
    </div>
  </motion.aside>
);

export default PriceDetails;
