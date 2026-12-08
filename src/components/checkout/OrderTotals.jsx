import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCartCurrency } from "@/lib/cartPricing";

const PriceRow = ({ label, children }) => (
  <div className="flex justify-between text-sm">
    <span className="text-muted">{label}</span>
    {children}
  </div>
);

const OrderTotals = ({ subtotal, tax, total, isPlacing, canPlaceOrder }) => (
  <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm">
    <h2 className="mb-4 text-base font-semibold text-foreground">Price Details</h2>
    <div className="space-y-3 border-b border-border/60 pb-4">
      <PriceRow label="Subtotal">
        <span className="font-medium text-foreground">{formatCartCurrency(subtotal)}</span>
      </PriceRow>
      <PriceRow label="Tax (5%)">
        <span className="font-medium text-foreground">{formatCartCurrency(tax)}</span>
      </PriceRow>
      <PriceRow label="Delivery">
        <span className="font-medium text-green-600">Free</span>
      </PriceRow>
    </div>
    <div className="flex justify-between py-4">
      <span className="font-semibold text-foreground">Total Amount</span>
      <span className="text-lg font-bold text-primary">{formatCartCurrency(total)}</span>
    </div>

    <Button type="submit" disabled={isPlacing || !canPlaceOrder} className="w-full">
      {isPlacing ? "Placing Order…" : "Place Order"}
      {!isPlacing && <ArrowRight className="ml-2 h-4 w-4" />}
    </Button>

    <Link
      to="/cart"
      className="mt-3 block text-center text-sm font-medium text-primary transition-colors hover:text-green-700"
    >
      ← Back to Cart
    </Link>
  </div>
);

export default OrderTotals;
